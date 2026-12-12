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

// Carga automática de los gifs/imágenes de videos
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

const clockTicks = Array.from({ length: 12 }, (_, i) => ({
  angle: i * 30,
  isMajor: i % 3 === 0,
}));

onMounted(() => {
  if (!sectionEl.value) return;

  ctx = gsap.context(() => {
    // --- ESTADOS INICIALES ---
    gsap.set(".js-title", { autoAlpha: 0, y: 20 });
    gsap.set(".js-carousels", { autoAlpha: 0, y: 50 });
    gsap.set(".js-era-title-clock", { autoAlpha: 0, y: -24 });
    gsap.set(".js-clock-wrapper", { autoAlpha: 0, x: "-65vw" });
    gsap.set(".js-white-portal", { autoAlpha: 0, scale: 0 });

    // Paisaje siglo XIX
    gsap.set(".js-landscape-sky", { autoAlpha: 0 });
    gsap.set(".js-era-title-new", { autoAlpha: 0, y: -30 });
    gsap.set(".js-cloud-left", { x: "-20vw", y: "-20vh", autoAlpha: 0 });
    gsap.set(".js-cloud-right", { x: "20vw", y: "-20vh", autoAlpha: 0 });
    gsap.set(".js-mountain-left", { y: "45vh", autoAlpha: 0 });
    gsap.set(".js-mountain-right", { y: "45vh", autoAlpha: 0 });
    gsap.set(".js-grass-bg", { y: "30vh", autoAlpha: 0 });
    gsap.set(".js-crops-mound", { y: "40vh", autoAlpha: 0 });

    // Saco de fertilizante
    gsap.set(".js-sack-container", { y: "60vh", autoAlpha: 0 });

    // Transición Prosperidad Falaz
    gsap.set(".js-flash-white", { autoAlpha: 0 });
    gsap.set(".js-falaz-title", { autoAlpha: 0, scale: 0.95 });

    // --- TIMELINE SCROLLTRIGGER ---
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionEl.value,
        start: "top top",
        end: "+=850%", // Ampliado para abarcar las 9 paradas de forma holgada
        pin: true,
        scrub: 0.6,
      },
    });

    // step-0: Fondo oscuro inicial
    tl.addLabel("step-0")

      // step-1: Fade-in "Perú es clave"
      .to(".js-title", {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
      })
      .addLabel("step-1")

      // step-2: Título sube y entran carousels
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

      // step-3: Salen videos, entra el reloj girando antihorario + "Siglo XIX"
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
      .to(
        ".js-minute-hand",
        {
          rotation: -1080,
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
        ".js-era-title-clock",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
        },
        "<0.4",
      )
      .addLabel("step-3")

      // step-4: Expansión del círculo blanco con blur cubriendo todo
      .to(".js-white-portal", {
        autoAlpha: 1,
        scale: 1,
        duration: 1.1,
        ease: "power2.inOut",
      })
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
      .to(
        ".js-white-portal",
        {
          filter: "blur(0px)",
          duration: 0.35,
          ease: "none",
        },
        ">-0.35",
      )
      .addLabel("step-4")

      // step-5: El reloj se va; el fondo se tiñe de celeste, brotan pasto, montañas, cosechas, nubes y el título rediseñado
      .set([".js-clock-wrapper", ".js-era-title-clock"], { autoAlpha: 0 })
      .to(".js-landscape-sky", {
        autoAlpha: 1,
        duration: 0.6,
        ease: "power1.inOut",
      })
      .to(
        ".js-white-portal",
        {
          autoAlpha: 0,
          duration: 0.4,
        },
        "<",
      )
      .to(".js-grass-bg", {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: "back.out(1.1)",
      })
      .to(
        [".js-mountain-left", ".js-mountain-right"],
        {
          autoAlpha: 1,
          y: -290,
          duration: 0.85,
          stagger: 0.08,
          ease: "power2.out",
        },
        "<0.2",
      )
      .to(
        ".js-crops-mound",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: "power2.out",
        },
        "<0.2",
      )
      .to(
        [".js-cloud-left", ".js-cloud-right"],
        {
          autoAlpha: 1,
          x: 0,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
        },
        "<0.3",
      )
      .to(
        ".js-era-title-new",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          ease: "power2.out",
        },
        "<0.2",
      )
      .addLabel("step-5")

      // step-6: Sube el saco de fertilizante desde abajo
      .to(".js-sack-container", {
        autoAlpha: 1,
        y: 0,
        scale: 2,
        duration: 0.9,
        ease: "back.out(1.15)",
      })
      .to(
        ".js-grass-bg",
        {
          autoAlpha: 1,
          y: 40,
          duration: 0.7,
          ease: "back.out(1.1)",
        },
        "<",
      )
      .to(
        ".js-mountain-right",
        {
          autoAlpha: 1,
          x: 30,
          duration: 0.85,
          stagger: 0.08,
          ease: "power2.out",
        },
        "<",
      )
      .to(
        ".js-mountain-left",
        {
          autoAlpha: 1,
          x: -30,
          duration: 0.85,
          stagger: 0.08,
          ease: "power2.out",
        },
        "<",
      )
      .to(
        ".js-crops-mound",
        {
          autoAlpha: 1,
          y: 20,
          duration: 0.85,
          stagger: 0.08,
          ease: "power2.out",
        },
        "<",
      )
      .to(
        ".js-cloud-left",
        {
          autoAlpha: 1,
          x: -30,
          duration: 0.8,
          ease: "power2.out",
        },
        "<",
      )
      .to(
        ".js-cloud-right",
        {
          autoAlpha: 1,
          x: 30,
          duration: 0.8,
          ease: "power2.out",
        },
        "<",
      )
      .addLabel("step-6")

      // step-7: Flash / fade in a blanco y aparece "Prosperidad falaz"
      .to(".js-flash-white", {
        autoAlpha: 1,
        duration: 0.65,
        ease: "power2.inOut",
      })
      .to(
        ".js-falaz-title",
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
        },
        ">-0.1",
      )
      .addLabel("step-7")

      // step-8: Se consolida en blanco limpio, ocultando todo para la siguiente escena
      .to(".js-falaz-title", {
        autoAlpha: 0,
        y: -15,
        duration: 0.5,
        ease: "power2.in",
      })
      .set(
        [
          ".js-landscape-sky",
          ".js-grass-bg",
          ".js-mountain-left",
          ".js-mountain-right",
          ".js-crops-mound",
          ".js-cloud-left",
          ".js-cloud-right",
          ".js-era-title-new",
          ".js-sack-container",
        ],
        { autoAlpha: 0 },
      )
      .addLabel("step-8");

    if (tl.scrollTrigger) {
      registerScene(props.order, tl.scrollTrigger, [
        "step-0",
        "step-1",
        "step-2",
        "step-3",
        "step-4",
        "step-5",
        "step-6",
        "step-7",
        "step-8",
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
    <!-- CAPA 1: Título principal ("Perú es clave") -->
    <h1
      class="js-title relative z-20 text-center font-bold tracking-tight text-6xl md:text-8xl select-none"
    >
      Perú es clave
    </h1>

    <!-- 3 carousels infinitos de videos -->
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

    <!-- CAPA 2: Reloj + Título provisional "Siglo XIX" -->
    <h2
      class="js-era-title-clock absolute top-[9vh] z-20 text-center font-bold tracking-tight text-5xl md:text-7xl text-zinc-100 select-none"
    >
      Siglo XIX
    </h2>

    <div
      class="js-clock-wrapper absolute inset-0 z-20 flex items-center justify-center pt-[8vh] pointer-events-none"
    >
      <svg
        viewBox="0 0 500 500"
        class="w-[46vmin] h-[46vmin] max-w-[420px] max-h-[420px] drop-shadow-[0_18px_35px_rgba(0,0,0,0.65)]"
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
        <circle
          cx="250"
          cy="250"
          r="204"
          fill="url(#goldBezel)"
          stroke="#4a3108"
          stroke-width="8"
        />
        <path
          d="M 88 188 A 178 178 0 0 1 196 82"
          fill="none"
          stroke="#fff6cc"
          stroke-width="10"
          stroke-linecap="round"
          opacity="0.75"
        />
        <circle
          cx="250"
          cy="250"
          r="176"
          fill="url(#goldInner)"
          stroke="#4a3108"
          stroke-width="5"
        />
        <circle
          cx="250"
          cy="250"
          r="164"
          fill="url(#dialFace)"
          stroke="#4a3108"
          stroke-width="5"
        />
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
        <circle
          cx="250"
          cy="250"
          r="16"
          fill="url(#goldBezel)"
          stroke="#4a3108"
          stroke-width="5"
        />
      </svg>
    </div>

    <!-- Círculo blanco que se expande -->
    <div
      class="js-white-portal pointer-events-none absolute left-1/2 top-1/2 z-30 h-[155vmax] w-[155vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white will-change-transform"
      style="filter: blur(36px)"
    />

    <!-- CAPA 3: Paisaje del Siglo XIX -->
    <div
      class="js-landscape-sky absolute inset-0 z-10 bg-[#38bdf8] pointer-events-none"
    >
      <!-- Nubes superiores -->
      <img
        src="@/assets/nube-1.svg"
        class="js-cloud-left absolute left-4 top-4 w-[28vw] max-w-[320px] opacity-90 object-contain"
        alt="Nube"
      />
      <img
        src="@/assets/nube-4.svg"
        class="js-cloud-right absolute right-4 top-4 w-[28vw] max-w-[320px] opacity-90 object-contain"
        alt="Nube"
      />

      <!-- Título "Siglo XIX" (Rediseñado) -->
      <div
        class="js-era-title-new absolute top-[7vh] inset-x-0 text-center z-20"
      >
        <span
          class="font-serif italic text-amber-50 text-xl tracking-widest uppercase opacity-75 block mb-1"
        >
          Hacia el año
        </span>
        <h2
          class="font-serif font-bold text-5xl md:text-7xl text-[#1e293b] tracking-wider drop-shadow-sm select-none"
        >
          Siglo XIX
        </h2>
      </div>

      <!-- Montañas y pasto -->
      <img
        src="@/assets/montana-izq.svg"
        class="js-mountain-left absolute bottom-0 -left-20 h-[65vh] w-[42vw] object-contain object-bottom"
        alt="Montaña"
      />
      <img
        src="@/assets/montana-der.svg"
        class="js-mountain-right absolute bottom-0 right-0 h-[65vh] w-[42vw] object-contain object-bottom"
        alt="Montaña"
      />
      <div
        class="js-grass-bg absolute bottom-0 inset-x-0 h-[35vh] bg-[#4ade80] rounded-t-[50%_25%]"
      />
      <img
        src="@/assets/cosechas.svg"
        class="js-crops-mound absolute bottom-0 left-1/2 -translate-x-1/2 h-[38vh] w-[75vw] max-w-[1024px] object-contain object-bottom z-10"
        alt="Cosechas"
      />

      <!-- Saco de fertilizante flotante -->
      <div
        class="js-sack-container absolute bottom-[32vh] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center justify-center w-[25vmin] h-[25vmin] min-w-[180px] min-h-[180px]"
      >
        <!-- Aura rotando continuamente (independiente del scroll) -->
        <div
          class="js-aura absolute inset-0 flex items-center justify-center aura-spin"
        >
          <svg viewBox="0 0 200 200" class="w-full h-full opacity-80">
            <g
              transform="translate(100, 100)"
              stroke="#fef08a"
              stroke-width="4"
            >
              <line
                v-for="i in 16"
                :key="i"
                x1="0"
                y1="0"
                x2="0"
                y2="90"
                :transform="`rotate(${i * 22.5})`"
                opacity="0.65"
              />
            </g>
          </svg>
        </div>
        <!-- Saco -->
        <img
          src="@/assets/saco-desconocido.svg"
          class="relative z-10 w-[82%] h-[82%] object-contain drop-shadow-[0_12px_24px_rgba(234,179,8,0.4)]"
          alt="Saco de fertilizante"
        />
      </div>
    </div>

    <!-- CAPA 4: Transición Prosperidad Falaz & Lienzo Blanco Final -->
    <div
      class="js-flash-white absolute inset-0 z-40 bg-white flex flex-col items-center justify-center pointer-events-none"
    >
      <div class="js-falaz-title text-center px-6">
        <span
          class="font-sans font-semibold tracking-[0.25em] text-zinc-400 text-sm md:text-base uppercase block mb-3"
        >
          Una bonanza inesperada
        </span>
        <h1
          class="font-serif font-black text-5xl md:text-8xl text-[#1e293b] leading-tight select-none"
        >
          Prosperidad falaz
        </h1>
        <div
          class="w-24 h-1 bg-amber-500 mx-auto mt-6 rounded-full opacity-80"
        />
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

@keyframes aura-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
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

.aura-spin {
  animation: aura-rotate 24s linear infinite;
  transform-origin: center center;
  will-change: transform;
}
</style>
