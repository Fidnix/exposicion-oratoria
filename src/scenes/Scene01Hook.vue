<!-- src/scenes/Scene01Hook.vue -->
<script setup lang="ts">
import { computed, onMounted, onUnmounted, useTemplateRef } from "vue";
import gsap from "gsap";
import { useScrollDeck } from "@/composables/useScrollDeck";

const props = defineProps<{
  order: number;
}>();

const { registerScene } = useScrollDeck();
const sectionEl = useTemplateRef<HTMLElement>("sectionRef");
let ctx: gsap.Context | null = null;

// Carga automática de todos los gifs/imágenes en src/assets/peru-es-clave/
// Vite resuelve las rutas y hashes automáticamente para GitHub Pages
const assetModules = import.meta.glob<string>(
  "@/assets/peru-es-clave/*.{gif,jpg,jpeg,png,webp}",
  { eager: true, import: "default" },
);

const allMedia = Object.values(assetModules);

// Reparte los archivos en 3 filas; si la carpeta está vacía, genera 5 placeholders por fila
const rows = computed(() => {
  if (allMedia.length === 0) {
    return [0, 1, 2].map((rowIdx) =>
      Array.from({ length: 5 }, (_, i) => ({
        id: `placeholder-${rowIdx}-${i}`,
        src: "",
        label: `Video ${rowIdx * 5 + i + 1}`,
      })),
    );
  }

  // Asegura al menos 6 ítems por fila para cubrir pantallas anchas sin cortes
  const minPerRow = 6;
  const buckets: string[][] = [[], [], []];
  allMedia.forEach((src, i) => buckets[i % 3]!.push(src));

  return buckets.map((bucket, rowIdx) => {
    const base = bucket.length > 0 ? bucket : allMedia;
    const filled: { id: string; src: string; label: string }[] = [];
    while (filled.length < minPerRow) {
      base.forEach((src, i) => {
        filled.push({ id: `r${rowIdx}-${filled.length}-${i}`, src, label: "" });
      });
    }
    return filled;
  });
});

onMounted(() => {
  if (!sectionEl.value) return;

  ctx = gsap.context(() => {
    // Estado inicial: fondo oscuro limpio, título y carousels ocultos
    gsap.set(".js-title", { autoAlpha: 0, y: 20 });
    gsap.set(".js-carousels", { autoAlpha: 0, y: 50 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionEl.value,
        start: "top top",
        end: "+=250%", // Espacio de scroll para las 3 paradas
        pin: true,
        scrub: 0.6,
        snap: {
          snapTo: "labelsDirectional",
          duration: { min: 0.2, max: 0.45 },
          ease: "power2.inOut",
        },
      },
    });

    // Parada 0: Solo fondo oscuro
    tl.addLabel("step-0")
      // Parada 1: Fade in del título centrado
      .to(".js-title", {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
      })
      .addLabel("step-1")
      // Parada 2: El título sube y entran los 3 carousels con fade in
      .to(".js-title", {
        y: "-35vh",
        scale: 0.78,
        duration: 1,
        ease: "power3.inOut",
      })
      .to(
        ".js-carousels",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: "power2.out",
        },
        "<0.25", // Empieza mientras el título termina de subir
      )
      .addLabel("step-2");

    if (tl.scrollTrigger) {
      registerScene(props.order, tl.scrollTrigger, [
        "step-0",
        "step-1",
        "step-2",
      ]);
    }
  }, sectionEl.value);
});

onUnmounted(() => ctx?.revert());
</script>

<template>
  <section
    ref="sectionRef"
    class="relative h-screen w-full overflow-hidden bg-zinc-950 text-zinc-50 flex items-center justify-center"
  >
    <!-- Título principal (inicia centrado y sube a -35vh) -->
    <h1
      class="js-title relative z-20 text-center font-bold tracking-tight text-6xl md:text-8xl select-none"
    >
      Perú es clave
    </h1>

    <!-- Contenedor de los 3 carousels infinitos -->
    <div
      class="js-carousels absolute inset-x-0 bottom-[6vh] z-10 flex flex-col gap-4 md:gap-5"
    >
      <div
        v-for="(row, rowIndex) in rows"
        :key="rowIndex"
        class="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        <!-- Pista duplicada para bucle infinito sin saltos -->
        <div
          class="marquee-track flex w-max gap-4 md:gap-5"
          :class="rowIndex % 2 === 1 ? 'marquee-reverse' : 'marquee-normal'"
        >
          <!-- Copia 1 y Copia 2 -->
          <template v-for="copy in 2" :key="copy">
            <div
              v-for="item in row"
              :key="`${copy}-${item.id}`"
              class="h-[19vh] aspect-video shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/90 flex items-center justify-center"
            >
              <img
                v-if="item.src"
                :src="item.src"
                alt=""
                loading="eager"
                class="h-full w-full object-cover"
              />
              <span v-else class="text-lg font-medium text-zinc-400">
                {{ item.label }}
              </span>
            </div>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes marquee-left {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@keyframes marquee-right {
  from {
    transform: translateX(-50%);
  }
  to {
    transform: translateX(0);
  }
}

.marquee-normal {
  animation: marquee-left 28s linear infinite;
  will-change: transform;
}

.marquee-reverse {
  animation: marquee-right 32s linear infinite;
  will-change: transform;
}
</style>
