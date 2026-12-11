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
const assetModules = import.meta.glob<string>(
  "@/assets/peru-es-clave/*.{gif,jpg,jpeg,png,webp}",
  { eager: true, import: "default" },
);

const allMedia = Object.values(assetModules);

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

// Ángulos para las 12 marcas del reloj
const clockTicks = Array.from({ length: 12 }, (_, i) => ({
  angle: i * 30,
  isMajor: i % 3 === 0,
}));

onMounted(() => {
  if (!sectionEl.value) return;

  ctx = gsap.context(() => {
    // Estados iniciales
    gsap.set(".js-title", { autoAlpha: 0, y: 20 });
    gsap.set(".js-carousels", { autoAlpha: 0, y: 50 });
    gsap.set(".js-era-title", { autoAlpha: 0, y: -24 });
    gsap.set(".js-clock-wrapper", { autoAlpha: 0, x: "-65vw" });
    gsap.set(".js-white-portal", { autoAlpha: 0, scale: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionEl.value,
        start: "top top",
        end: "+=450%", // Espacio ampliado para las 5 paradas (step-0 a step-4)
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

      // Parada 2: El título sube y entran los 3 carousels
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
        "<0.25",
      )
      .addLabel("step-2")

      // Parada 3: Fade out de título + carousels; entra el reloj desde la izquierda girando antihorario
      .to([".js-title", ".js-carousels"], {
        autoAlpha: 0,
        duration: 0.55,
        ease: "power2.in",
      })
      .to(
        ".js-clock-wrapper",
        {
          autoAlpha: 1,
          x: 0,
          duration: 1.1,
          ease: "power3.out",
        },
        ">-0.1",
      )
      // Giro antihorario (valores negativos) centrado exactamente en (250, 250) del viewBox
      .to(
        ".js-minute-hand",
        {
          rotation: -1080 * 6, // 3 vueltas completas en sentido antihorario
          svgOrigin: "250 250",
          duration: 1.4,
          ease: "power2.inOut",
        },
        "<",
      )
      .to(
        ".js-hour-hand",
        {
          rotation: -270,
          svgOrigin: "250 250",
          duration: 1.4,
          ease: "power2.inOut",
        },
        "<",
      )
      .to(
        ".js-era-title",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
        },
        "<0.45",
      )
      .addLabel("step-3")

      // Parada 4: Círculo blanco con blur crece desde el centro hasta cubrir toda la pantalla
      .to(".js-white-portal", {
        autoAlpha: 1,
        scale: 1,
        duration: 1.1,
        ease: "power2.inOut",
      })
      // Un último impulso antihorario mientras el blanco cubre la escena
      .to(
        ".js-minute-hand",
        {
          rotation: "-=360",
          svgOrigin: "250 250",
          duration: 0.9,
          ease: "power2.in",
        },
        "<",
      )
      // Reduce el blur al final para garantizar fondo blanco sólido en los bordes
      .to(
        ".js-white-portal",
        {
          filter: "blur(0px)",
          duration: 0.35,
          ease: "none",
        },
        ">-0.35",
      )
      .addLabel("step-4");

    if (tl.scrollTrigger) {
      registerScene(props.order, tl.scrollTrigger, [
        "step-0",
        "step-1",
        "step-2",
        "step-3",
        "step-4",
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
    <!-- Título principal -->
    <h1
      class="js-title relative z-20 text-center font-bold tracking-tight text-6xl md:text-8xl select-none"
    >
      Perú es clave
    </h1>

    <!-- 3 carousels infinitos -->
    <div
      class="js-carousels absolute inset-x-0 bottom-[6vh] z-10 flex flex-col gap-4 md:gap-5"
    >
      <div
        v-for="(row, rowIndex) in rows"
        :key="rowIndex"
        class="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        <div
          class="marquee-track flex w-max gap-4 md:gap-5"
          :class="rowIndex % 2 === 1 ? 'marquee-reverse' : 'marquee-normal'"
        >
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

    <!-- Paso 3: Título "Siglo XIX" + Reloj -->
    <h2
      class="js-era-title absolute top-[9vh] z-20 text-center font-bold tracking-tight text-5xl md:text-7xl text-zinc-100 select-none"
    >
      Siglo XIX
    </h2>

    <div
      class="js-clock-wrapper absolute inset-0 z-20 flex items-center justify-center pt-[8vh] pointer-events-none"
    >
      <svg
        viewBox="0 0 500 500"
        class="w-[46vmin] h-[46vmin] max-w-[420px] max-h-[420px] drop-shadow-[0_18px_35px_rgba(0,0,0,0.65)]"
        aria-label="Reloj retrocediendo en el tiempo"
      >
        <defs>
          <linearGradient id="goldBezel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f8dc75" />
            <stop offset="50%" stop-color="#dfb135" />
            <stop offset="100%" stop-color="#a87612" />
          </linearGradient>
          <linearGradient id="goldInner" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#b58118" />
            <stop offset="100%" stop-color="#f0cb5c" />
          </linearGradient>
          <radialGradient id="dialFace" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="88%" stop-color="#f7f5f0" />
            <stop offset="100%" stop-color="#e5e0d5" />
          </radialGradient>
        </defs>

        <!-- Corona / botón lateral superior derecho -->
        <g transform="rotate(60 250 250)">
          <rect
            x="237"
            y="24"
            width="26"
            height="34"
            rx="4"
            fill="url(#goldBezel)"
            stroke="#4a3108"
            stroke-width="6"
          />
          <rect
            x="225"
            y="10"
            width="50"
            height="20"
            rx="7"
            fill="url(#goldBezel)"
            stroke="#4a3108"
            stroke-width="6"
          />
        </g>

        <!-- Marco exterior dorado -->
        <circle
          cx="250"
          cy="250"
          r="204"
          fill="url(#goldBezel)"
          stroke="#4a3108"
          stroke-width="8"
        />

        <!-- Brillo superior izquierdo del marco -->
        <path
          d="M 88 188 A 178 178 0 0 1 196 82"
          fill="none"
          stroke="#fff6cc"
          stroke-width="10"
          stroke-linecap="round"
          opacity="0.75"
        />

        <!-- Anillo interior -->
        <circle
          cx="250"
          cy="250"
          r="176"
          fill="url(#goldInner)"
          stroke="#4a3108"
          stroke-width="5"
        />

        <!-- Carátula blanca -->
        <circle
          cx="250"
          cy="250"
          r="164"
          fill="url(#dialFace)"
          stroke="#4a3108"
          stroke-width="5"
        />

        <!-- Marcas de las 12 horas -->
        <g>
          <rect
            v-for="tick in clockTicks"
            :key="tick.angle"
            :x="tick.isMajor ? 245 : 246.5"
            :y="102"
            :width="tick.isMajor ? 10 : 7"
            :height="tick.isMajor ? 28 : 18"
            rx="2"
            fill="#d4a024"
            stroke="#4a3108"
            stroke-width="3"
            :transform="`rotate(${tick.angle} 250 250)`"
          />
        </g>

        <!-- Manecilla de la hora -->
        <g class="js-hour-hand">
          <rect
            x="244"
            y="156"
            width="12"
            height="94"
            rx="6"
            fill="#d4a024"
            stroke="#4a3108"
            stroke-width="4"
          />
        </g>

        <!-- Manecilla de los minutos -->
        <g class="js-minute-hand">
          <rect
            x="245.5"
            y="114"
            width="9"
            height="136"
            rx="4.5"
            fill="#f2c94c"
            stroke="#4a3108"
            stroke-width="4"
          />
        </g>

        <!-- Pivote central -->
        <circle
          cx="250"
          cy="250"
          r="16"
          fill="url(#goldBezel)"
          stroke="#4a3108"
          stroke-width="5"
        />
        <circle cx="245" cy="245" r="4" fill="#fff7d6" opacity="0.9" />
      </svg>
    </div>

    <!-- Paso 4: Círculo blanco con blur que crece desde el centro -->
    <div
      class="js-white-portal pointer-events-none absolute left-1/2 top-1/2 z-30 h-[155vmax] w-[155vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white will-change-transform"
      style="filter: blur(36px)"
    />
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
