<!-- src/scenes/Scene02Contexto.vue -->
<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from "vue";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useScrollDeck } from "@/composables/useScrollDeck";
import TitlePlaque from "@/components/ui/TitlePlaque.vue";

gsap.registerPlugin(DrawSVGPlugin);

// Assets comunes
import bubbleChatPng from "@/assets/common/bubble-chat.png";
import gobiernoSvg from "@/assets/common/gobierno.svg";
import mundoSvg from "@/assets/common/mundo.svg";

// Assets parte 2
import monedaSvg from "@/assets/parte2/moneda.svg";
import billeteSvg from "@/assets/parte2/billete.svg";
import islaGuaneraSvg from "@/assets/parte2/isla-guanera.svg";
import marTraseraSvg from "@/assets/parte2/mar-capa-trasera.svg";
import marMediaSvg from "@/assets/parte2/mar-capa-media.svg";
import marFrontalSvg from "@/assets/parte2/mar-capa-frontal.svg";
import aveReposo1Svg from "@/assets/parte2/ave-reposo1.svg";
import aveReposo2Svg from "@/assets/parte2/ave-reposo2.svg";
import aveReposo3Svg from "@/assets/parte2/ave-reposo3.svg";
import aveVolandoSvg from "@/assets/parte2/ave-volando.svg";
import fabricaSvg from "@/assets/parte2/fabrica.svg";
import trigoSanoSvg from "@/assets/parte2/trigo-sano.svg";
import trigoSano1Svg from "@/assets/parte2/trigo-sano-1.svg";
import trigoSano2Svg from "@/assets/parte2/trigo-sano-2.svg";
import trigoSecoSvg from "@/assets/parte2/trigo-seco.svg";
import trigoSeco2Svg from "@/assets/parte2/trigo-seco-2.svg";
import trigoSeco3Svg from "@/assets/parte2/trigo-seco-3.svg";
import jorgeBasadrePng from "@/assets/parte2/jorge-basadre.jpg";

const props = defineProps<{
  order: number;
}>();

const { registerScene } = useScrollDeck();
const sectionEl = useTemplateRef<HTMLElement>("sectionRef");
let ctx: gsap.Context | null = null;

// --- DATOS: ESCENARIO A (PALACIO) ---
const moneyRain = [
  {
    id: 1,
    type: "coin",
    left: 6,
    size: 68,
    duration: 5.4,
    delay: -1.2,
    drift: 18,
  },
  {
    id: 2,
    type: "bill",
    left: 13,
    size: 96,
    duration: 6.8,
    delay: -4.1,
    drift: -24,
  },
  {
    id: 3,
    type: "coin",
    left: 19,
    size: 58,
    duration: 4.9,
    delay: -2.7,
    drift: 14,
  },
  {
    id: 4,
    type: "bill",
    left: 26,
    size: 88,
    duration: 7.2,
    delay: -0.6,
    drift: 26,
  },
  {
    id: 5,
    type: "coin",
    left: 32,
    size: 74,
    duration: 5.8,
    delay: -3.8,
    drift: -16,
  },
  {
    id: 6,
    type: "bill",
    left: 39,
    size: 84,
    duration: 6.4,
    delay: -5.2,
    drift: 20,
  },
  {
    id: 7,
    type: "coin",
    left: 46,
    size: 62,
    duration: 5.1,
    delay: -1.9,
    drift: -22,
  },
  {
    id: 8,
    type: "bill",
    left: 53,
    size: 92,
    duration: 7.5,
    delay: -3.3,
    drift: 16,
  },
  {
    id: 9,
    type: "coin",
    left: 60,
    size: 70,
    duration: 5.6,
    delay: -0.4,
    drift: -18,
  },
  {
    id: 10,
    type: "bill",
    left: 67,
    size: 86,
    duration: 6.6,
    delay: -4.8,
    drift: 24,
  },
  {
    id: 11,
    type: "coin",
    left: 74,
    size: 76,
    duration: 5.2,
    delay: -2.1,
    drift: -14,
  },
  {
    id: 12,
    type: "bill",
    left: 81,
    size: 94,
    duration: 7.0,
    delay: -5.7,
    drift: 22,
  },
  {
    id: 13,
    type: "coin",
    left: 87,
    size: 64,
    duration: 4.8,
    delay: -1.5,
    drift: -20,
  },
  {
    id: 14,
    type: "bill",
    left: 93,
    size: 88,
    duration: 6.3,
    delay: -3.6,
    drift: 15,
  },
  {
    id: 15,
    type: "coin",
    left: 10,
    size: 54,
    duration: 6.1,
    delay: -3.0,
    drift: -12,
  },
  {
    id: 16,
    type: "bill",
    left: 29,
    size: 80,
    duration: 7.6,
    delay: -6.1,
    drift: 18,
  },
  {
    id: 17,
    type: "coin",
    left: 50,
    size: 66,
    duration: 5.9,
    delay: -4.4,
    drift: 12,
  },
  {
    id: 18,
    type: "bill",
    left: 71,
    size: 82,
    duration: 6.9,
    delay: -1.1,
    drift: -25,
  },
  {
    id: 19,
    type: "coin",
    left: 84,
    size: 60,
    duration: 5.3,
    delay: -3.9,
    drift: 19,
  },
  {
    id: 20,
    type: "bill",
    left: 43,
    size: 90,
    duration: 7.4,
    delay: -2.4,
    drift: -18,
  },
];

const crowdPeople = [
  {
    id: 1,
    left: -4,
    size: 17,
    bottom: -10,
    jump: 18,
    duration: 0.92,
    delay: 0.0,
  },
  {
    id: 2,
    left: 6,
    size: 19,
    bottom: -9,
    jump: 24,
    duration: 0.78,
    delay: 0.22,
  },
  {
    id: 3,
    left: 17,
    size: 16,
    bottom: -12,
    jump: 20,
    duration: 1.05,
    delay: 0.48,
  },
  {
    id: 4,
    left: 26,
    size: 15,
    bottom: -13,
    jump: 16,
    duration: 0.86,
    delay: 0.14,
  },
  {
    id: 5,
    left: 37,
    size: 20,
    bottom: -10,
    jump: 26,
    duration: 0.82,
    delay: 0.36,
  },
  {
    id: 6,
    left: 50,
    size: 17,
    bottom: -12,
    jump: 19,
    duration: 0.96,
    delay: 0.1,
  },
  {
    id: 7,
    left: 59,
    size: 18,
    bottom: -11,
    jump: 22,
    duration: 0.88,
    delay: 0.52,
  },
  {
    id: 8,
    left: 70,
    size: 16,
    bottom: -13,
    jump: 17,
    duration: 1.02,
    delay: 0.28,
  },
  {
    id: 9,
    left: 79,
    size: 18,
    bottom: -10,
    jump: 25,
    duration: 0.76,
    delay: 0.08,
  },
  {
    id: 10,
    left: 89,
    size: 19,
    bottom: -9,
    jump: 21,
    duration: 0.9,
    delay: 0.41,
  },
];

const palaceBubbles = [
  {
    id: "money",
    emojis: "🤑",
    flipped: false,
    posClass: "left-[11vw] bottom-[19vh] w-[26vw] max-w-[340px] min-w-[200px]",
  },
  {
    id: "progress",
    emojis: "⬆️ ⚙️",
    flipped: true,
    posClass: "left-[47vw] bottom-[11vh] w-[26vw] max-w-[340px] min-w-[200px]",
  },
  {
    id: "hope",
    emojis: "🥹",
    flipped: true,
    posClass: "right-[2vw] bottom-[26vh] w-[26vw] max-w-[340px] min-w-[200px]",
  },
];

// --- DATOS: ESCENARIO C (MAPA MUNDI) ---
// 7 puntos dispersos sobre Europa en coordenadas % exactas de mundo.svg
const healthyWheats = [trigoSanoSvg, trigoSano1Svg, trigoSano2Svg];
const dryWheats = [trigoSecoSvg, trigoSeco2Svg, trigoSeco3Svg];

const europeSpots = [
  {
    id: 1,
    left: 49.5,
    top: 24.4,
    healthy: healthyWheats[0]!,
    dry: dryWheats[0]!,
  }, // Francia
  {
    id: 2,
    left: 50.8,
    top: 20.8,
    healthy: healthyWheats[1]!,
    dry: dryWheats[1]!,
  }, // Benelux / N. Alemania
  {
    id: 3,
    left: 52.1,
    top: 21.9,
    healthy: healthyWheats[2]!,
    dry: dryWheats[2]!,
  }, // Alemania
  {
    id: 4,
    left: 53.9,
    top: 20.6,
    healthy: healthyWheats[0]!,
    dry: dryWheats[0]!,
  }, // Polonia
  {
    id: 5,
    left: 55.2,
    top: 18.7,
    healthy: healthyWheats[1]!,
    dry: dryWheats[1]!,
  }, // Báltico / Bielorrusia
  {
    id: 6,
    left: 54.4,
    top: 24.7,
    healthy: healthyWheats[2]!,
    dry: dryWheats[2]!,
  }, // Balcanes / Hungría
  {
    id: 7,
    left: 56.5,
    top: 22.9,
    healthy: healthyWheats[0]!,
    dry: dryWheats[1]!,
  }, // Ucrania / Rumania
];

// Helper de cámara: centra el punto (px%, py%) de mundo.svg en la pantalla al escalar
function cameraTo(px: number, py: number, scale: number) {
  return {
    xPercent: -(px - 50) * scale,
    yPercent: -(py - 50) * scale,
    scale,
  };
}

onMounted(() => {
  if (!sectionEl.value) return;

  ctx = gsap.context(() => {
    // --- ESTADOS INICIALES ---
    gsap.set(sectionEl.value, { backgroundColor: "#05a333" });
    gsap.set(".js-white-veil", { autoAlpha: 1 });
    gsap.set(".js-plaque", { autoAlpha: 1, y: 0 });

    // Títulos apilados dentro de la placa (100% seguro al hacer scrub hacia atrás)
    gsap.set(".js-title-dates", { autoAlpha: 1 });
    gsap.set([".js-title-industrial", ".js-title-crisis", ".js-title-guano"], {
      autoAlpha: 0,
    });

    // Bubbles del Palacio: escalado desde la colita (rayita)
    gsap.set(".js-palace-bubble.js-tail-left", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "20% 82%",
    });
    gsap.set(".js-palace-bubble.js-tail-right", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "80% 82%",
    });

    // Mar e Isla Guanera
    gsap.set(".js-sea-back", { y: "120%", autoAlpha: 0 });
    gsap.set(".js-island-group", { y: "110%", autoAlpha: 0 });
    gsap.set(".js-sea-mid", { y: "120%", autoAlpha: 0 });
    gsap.set(".js-sea-front", { y: "120%", autoAlpha: 0 });
    gsap.set(".js-bird-1", {
      x: "-48vw",
      y: "10vh",
      rotation: -10,
      autoAlpha: 0,
    });
    gsap.set(".js-bird-2", {
      x: "-55vw",
      y: "14vh",
      rotation: -8,
      autoAlpha: 0,
    });
    gsap.set(".js-bird-3", {
      x: "-65vw",
      y: "6vh",
      rotation: -12,
      autoAlpha: 0,
    });

    // Escenario Mapa Mundi
    gsap.set(".js-map-stage", { autoAlpha: 0 });
    gsap.set(".js-map-world", {
      ...cameraTo(50, 50, 1),
      transformOrigin: "50% 50%",
    });

    // Fábricas, trigo sano y trigo seco: escalado 0 -> 1 desde bottom center
    gsap.set([".js-factory", ".js-wheat-healthy", ".js-wheat-dry"], {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "bottom center",
    });

    // Todos los bubbles del mapa: escalado desde la colita
    gsap.set(".js-map-bubble.js-tail-left", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "20% 82%",
    });
    gsap.set(".js-map-bubble.js-tail-right", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "80% 82%",
    });

    // Línea de ruta Perú -> Europa lista para DrawSVG
    gsap.set(".js-route-mask-line", { drawSVG: "0%" });

    // Cierre: Jorge Basadre
    gsap.set(".js-basadre-stage", { autoAlpha: 0 });
    gsap.set(".js-basadre-title", { autoAlpha: 0, y: 18, scale: 0.96 });
    gsap.set(".js-basadre-photo", { autoAlpha: 0, y: 20 });

    // --- TIMELINE PRINCIPAL ---
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionEl.value,
        start: "top top",
        end: "+=950%",
        pin: true,
        scrub: 0.6,
        snap: {
          snapTo: "labelsDirectional",
          duration: { min: 0.25, max: 0.5 },
          ease: "power2.inOut",
        },
      },
    });

    // step-0: Pantalla blanca inicial (empalma con Scene01Hook)
    tl.addLabel("step-0")

      // step-1: Desvanece velo blanco -> Palacio + lluvia + pueblo + bubbles
      .to(".js-white-veil", {
        autoAlpha: 0,
        duration: 0.8,
        ease: "power2.inOut",
      })
      .to(
        ".js-palace-bubble",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.6,
          stagger: 0.12,
          ease: "back.out(1.4)",
        },
        "<0.3",
      )
      .addLabel("step-1")

      // step-2: Palacio sale a la izquierda -> cielo celeste -> mar parallax + isla + aves
      .to(".js-palace-stage", {
        x: "-115vw",
        duration: 1.1,
        ease: "power3.inOut",
      })
      .to(
        sectionEl.value,
        {
          backgroundColor: "#38e8ff",
          duration: 0.9,
          ease: "power2.inOut",
        },
        "<0.1",
      )
      .to(
        ".js-sea-back",
        { y: "0%", autoAlpha: 1, duration: 0.8, ease: "power3.out" },
        "<0.3",
      )
      .to(
        ".js-island-group",
        { y: "0%", autoAlpha: 1, duration: 0.95, ease: "power3.out" },
        "<0.12",
      )
      .to(
        ".js-sea-mid",
        { y: "0%", autoAlpha: 1, duration: 0.8, ease: "power3.out" },
        "<0.1",
      )
      .to(
        ".js-sea-front",
        { y: "0%", autoAlpha: 1, duration: 0.8, ease: "power3.out" },
        "<0.1",
      )
      .to(
        [".js-bird-1", ".js-bird-2", ".js-bird-3"],
        {
          x: 0,
          y: 0,
          rotation: 0,
          autoAlpha: 1,
          duration: 1.0,
          stagger: 0.14,
          ease: "power2.out",
        },
        "<0.15",
      )
      .addLabel("step-2")

      // step-3: Flash blanco (fade in -> swap -> fade out) mostrando el mapa mundi completo
      .to(".js-white-veil", {
        autoAlpha: 1,
        duration: 0.55,
        ease: "power2.inOut",
      })
      .set([".js-palace-stage", ".js-island-stage"], { autoAlpha: 0 })
      .set(".js-map-stage", { autoAlpha: 1 })
      .to(".js-white-veil", {
        autoAlpha: 0,
        duration: 0.65,
        ease: "power2.inOut",
      })
      .addLabel("step-3")

      // step-4: Zoom a Europa + cambio título a "Revolución industrial" + 7 fábricas + bubbles (⚙️⚙️⚙️, 📈)
      .to(".js-map-world", {
        ...cameraTo(52.8, 22.2, 4.3),
        duration: 1.25,
        ease: "power3.inOut",
      })
      .to(".js-title-dates", { autoAlpha: 0, duration: 0.35 }, "<0.25")
      .to(".js-title-industrial", { autoAlpha: 1, duration: 0.45 }, ">0.05")
      .to(
        ".js-factory",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "back.out(1.4)",
        },
        "<0.2",
      )
      .to(
        ".js-eu-b1",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.12,
          ease: "back.out(1.45)",
        },
        "<0.3",
      )
      .addLabel("step-4")

      // step-5: Fábricas -> Trigo sano (1..3); bubbles escalan 1->0 y 0->1 con 💲 y 📈
      .to(".js-factory", {
        scale: 0,
        autoAlpha: 0,
        duration: 0.4,
        stagger: 0.04,
        ease: "back.in(1.2)",
      })
      .to(
        ".js-eu-b1",
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.35,
          ease: "back.in(1.2)",
        },
        "<",
      )
      .to(
        ".js-wheat-healthy",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: "back.out(1.4)",
        },
        ">-0.05",
      )
      .to(
        ".js-eu-b2",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.12,
          ease: "back.out(1.45)",
        },
        "<0.1",
      )
      .addLabel("step-5")

      // step-6: Trigo sano -> Trigo seco; título -> "Crisis de crecimiento"; bubbles 1->0->1 (😨 ❗, 🍽️ ❌)
      .to(".js-title-industrial", { autoAlpha: 0, duration: 0.3 })
      .to(".js-title-crisis", { autoAlpha: 1, duration: 0.45 }, ">0.05")
      .to(
        ".js-wheat-healthy",
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.4,
          stagger: 0.04,
          ease: "back.in(1.2)",
        },
        "<",
      )
      .to(
        ".js-eu-b2",
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.35,
          ease: "back.in(1.2)",
        },
        "<",
      )
      .to(
        ".js-wheat-dry",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: "back.out(1.4)",
        },
        ">-0.05",
      )
      .to(
        ".js-eu-b3",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.12,
          ease: "back.out(1.45)",
        },
        "<0.1",
      )
      .addLabel("step-6")

      // step-7: Desaparece trigo seco y bubbles de Europa -> desplazamiento a Perú + título "Guano peruano" + bubbles Perú
      .to([".js-wheat-dry", ".js-eu-b3"], {
        scale: 0,
        autoAlpha: 0,
        duration: 0.4,
        ease: "back.in(1.1)",
      })
      .to(".js-title-crisis", { autoAlpha: 0, duration: 0.3 }, "<0.1")
      .to(
        ".js-map-world",
        {
          ...cameraTo(28.4, 62.0, 4.5),
          duration: 1.35,
          ease: "power3.inOut",
        },
        "<0.15",
      )
      .to(".js-title-guano", { autoAlpha: 1, duration: 0.45 }, "<0.5")
      .to(
        ".js-peru-b",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.14,
          ease: "back.out(1.45)",
        },
        ">-0.2",
      )
      .addLabel("step-7")

      // step-8: Zoom out (Perú + Europa) -> DrawSVG línea recta Perú a Europa -> nuevos bubbles Europa (😮‍💨, 😁)
      .to(".js-map-world", {
        ...cameraTo(40.5, 43.2, 1.95),
        duration: 1.25,
        ease: "power3.inOut",
      })
      .to(".js-route-mask-line", {
        drawSVG: "100%",
        duration: 1.0,
        ease: "power2.inOut",
      })
      .to(".js-eu-b4", {
        scale: 1,
        autoAlpha: 1,
        duration: 0.55,
        stagger: 0.14,
        ease: "back.out(1.45)",
      })
      .addLabel("step-8")

      // step-9: Fondo blanco + estilo "Prosperidad falaz" para Jorge Basadre + foto fade in
      .to(".js-plaque", {
        autoAlpha: 0,
        y: -16,
        duration: 0.4,
        ease: "power2.in",
      })
      .to(
        ".js-basadre-stage",
        {
          autoAlpha: 1,
          duration: 0.7,
          ease: "power2.inOut",
        },
        "<0.1",
      )
      .set(".js-map-stage", { autoAlpha: 0 })
      .to(
        ".js-basadre-title",
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: "power3.out",
        },
        ">-0.1",
      )
      .to(
        ".js-basadre-photo",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          ease: "power2.out",
        },
        "<0.2",
      )
      .addLabel("step-9")

      // step-10: Título e imagen de Jorge Basadre suben fuera de pantalla (empalme blanco)
      .to([".js-basadre-title", ".js-basadre-photo"], {
        y: "-115vh",
        autoAlpha: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.in",
      })
      .addLabel("step-10");

    if (tl.scrollTrigger) {
      // Omitimos "step-0" para empalmar sin clic extra tras el lienzo blanco de Scene01Hook.
      // Si pruebas Scene02Contexto sola, añade "step-0" al inicio del arreglo.
      registerScene(props.order, tl.scrollTrigger, [
        "step-1",
        "step-2",
        "step-3",
        "step-4",
        "step-5",
        "step-6",
        "step-7",
        "step-8",
        "step-9",
        "step-10",
      ]);
    }
  }, sectionEl.value);
});

onUnmounted(() => ctx?.revert());
</script>

<template>
  <section
    ref="sectionRef"
    class="relative h-screen w-full overflow-hidden select-none font-serif"
  >
    <!-- =========================================================
         PLACA DE TÍTULO PERSISTENTE (HTML + CSS)
         ========================================================= -->
    <div
      class="js-plaque absolute top-[3.5vh] inset-x-0 z-40 flex justify-center pointer-events-none"
    >
      <TitlePlaque>
        <div
          class="grid place-items-center text-3xl sm:text-4xl md:text-5xl leading-tight whitespace-nowrap"
        >
          <span class="js-title-dates col-start-1 row-start-1">1846-1875</span>
          <span class="js-title-industrial col-start-1 row-start-1">
            Revolución industrial
          </span>
          <span class="js-title-crisis col-start-1 row-start-1">
            Crisis de crecimiento
          </span>
          <span class="js-title-guano col-start-1 row-start-1">
            Guano peruano
          </span>
        </div>
      </TitlePlaque>
    </div>

    <!-- =========================================================
         ESCENARIO A: PALACIO DE GOBIERNO + LLUVIA + MULTITUD
         ========================================================= -->
    <div class="js-palace-stage absolute inset-0 z-20 will-change-transform">
      <!-- Lluvia infinita de monedas y billetes -->
      <div class="absolute inset-0 z-10 overflow-hidden pointer-events-none">
        <div
          v-for="item in moneyRain"
          :key="item.id"
          class="money-drop absolute -top-28"
          :style="{
            left: `${item.left}%`,
            width: `${item.size}px`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
            '--drift': `${item.drift}px`,
          }"
        >
          <img
            :src="item.type === 'coin' ? monedaSvg : billeteSvg"
            alt=""
            class="w-full h-auto drop-shadow-md"
          />
        </div>
      </div>

      <!-- Palacio de Gobierno -->
      <div
        class="absolute inset-x-0 bottom-0 z-20 flex justify-center items-end pointer-events-none"
      >
        <img
          :src="gobiernoSvg"
          alt="Palacio de Gobierno del Perú"
          class="w-[104vw] max-w-none h-[84vh] object-cover object-bottom"
        />
      </div>

      <!-- Speech bubbles del Palacio -->
      <div class="absolute inset-0 z-30 pointer-events-none">
        <div
          v-for="bubble in palaceBubbles"
          :key="bubble.id"
          class="js-palace-bubble bubble-box absolute aspect-[1.2/1] flex items-center justify-center"
          :class="[
            bubble.posClass,
            bubble.flipped ? 'js-tail-right' : 'js-tail-left',
          ]"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain drop-shadow-md"
            :class="{ '-scale-x-100': bubble.flipped }"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[22cqw] leading-none tracking-wide font-sans"
          >
            {{ bubble.emojis }}
          </span>
        </div>
      </div>

      <!-- Multitud saltando -->
      <div
        class="absolute inset-x-0 bottom-0 z-40 h-[28vh] pointer-events-none"
      >
        <div
          v-for="person in crowdPeople"
          :key="person.id"
          class="crowd-jump absolute rounded-full bg-zinc-950"
          :style="{
            left: `${person.left}vw`,
            width: `${person.size}vw`,
            height: `${person.size}vw`,
            bottom: `${person.bottom}vh`,
            animationDuration: `${person.duration}s`,
            animationDelay: `${person.delay}s`,
            '--jump': `${person.jump}px`,
          }"
        />
      </div>
    </div>

    <!-- =========================================================
         ESCENARIO B: MAR PARALLAX + ISLA GUANERA + AVES
         ========================================================= -->
    <div class="js-island-stage absolute inset-0 z-30 pointer-events-none">
      <img
        :src="aveVolandoSvg"
        alt=""
        class="js-bird-1 absolute left-[20vw] top-[38vh] z-20 w-[9.5vw] max-w-[130px] min-w-[72px] h-auto"
      />
      <img
        :src="aveVolandoSvg"
        alt=""
        class="js-bird-2 absolute left-[29vw] top-[44vh] z-20 w-[9.5vw] max-w-[130px] min-w-[72px] h-auto"
      />
      <img
        :src="aveVolandoSvg"
        alt=""
        class="js-bird-3 absolute left-[44vw] top-[35vh] z-20 w-[9.5vw] max-w-[130px] min-w-[72px] h-auto"
      />

      <!-- Mar trasera -->
      <div
        class="js-sea-back absolute inset-x-0 bottom-[7vh] z-10 h-[14vh] overflow-hidden"
      >
        <div class="sea-loop sea-slow flex w-[200%] h-full">
          <img
            :src="marTraseraSvg"
            alt=""
            class="w-1/2 h-full object-fill shrink-0"
          />
          <img
            :src="marTraseraSvg"
            alt=""
            class="w-1/2 h-full object-fill shrink-0"
          />
        </div>
      </div>

      <!-- Isla guanera + aves en reposo -->
      <div
        class="js-island-group absolute right-[5vw] bottom-[6vh] z-20 w-[45vw] max-w-[660px] min-w-[320px]"
      >
        <img
          :src="islaGuaneraSvg"
          alt="Isla guanera"
          class="w-full h-auto block relative z-10"
        />
        <img
          :src="aveReposo3Svg"
          alt=""
          class="absolute left-[2%] bottom-[17%] z-20 w-[18%] h-auto"
        />
        <img
          :src="aveReposo1Svg"
          alt=""
          class="absolute left-[22%] bottom-[52%] z-20 w-[26%] h-auto"
        />
        <img
          :src="aveReposo2Svg"
          alt=""
          class="absolute left-[54%] bottom-[52%] z-20 w-[16%] h-auto"
        />
      </div>

      <!-- Mar media -->
      <div
        class="js-sea-mid absolute inset-x-0 bottom-[3vh] z-30 h-[14vh] overflow-hidden"
      >
        <div class="sea-loop sea-mid flex w-[200%] h-full">
          <img
            :src="marMediaSvg"
            alt=""
            class="w-1/2 h-full object-fill shrink-0"
          />
          <img
            :src="marMediaSvg"
            alt=""
            class="w-1/2 h-full object-fill shrink-0"
          />
        </div>
      </div>

      <!-- Mar frontal -->
      <div
        class="js-sea-front absolute inset-x-0 bottom-0 z-40 h-[12vh] overflow-hidden"
      >
        <div class="sea-loop sea-fast flex w-[200%] h-full">
          <img
            :src="marFrontalSvg"
            alt=""
            class="w-1/2 h-full object-fill shrink-0"
          />
          <img
            :src="marFrontalSvg"
            alt=""
            class="w-1/2 h-full object-fill shrink-0"
          />
        </div>
      </div>
    </div>

    <!-- =========================================================
         ESCENARIO C: MAPA MUNDI (EUROPA -> PERÚ -> RUTA DRAWSVG)
         ========================================================= -->
    <div
      class="js-map-stage absolute inset-0 z-30 bg-[#38e8ff] flex items-center justify-center overflow-hidden pointer-events-none"
    >
      <!-- Contenedor cámara: todos los elementos en % se mantienen clavados al mapa -->
      <div
        class="js-map-world relative w-[96vw] max-w-[1680px] will-change-transform"
      >
        <img :src="mundoSvg" alt="Mapa mundi" class="w-full h-auto block" />

        <!-- Ruta recta Perú -> Europa animada con DrawSVGPlugin sobre máscara -->
        <svg
          viewBox="0 0 1000 425"
          preserveAspectRatio="none"
          class="absolute inset-0 z-20 w-full h-full overflow-visible"
        >
          <defs>
            <mask id="guano-route-mask">
              <line
                class="js-route-mask-line"
                x1="282"
                y1="268"
                x2="508"
                y2="104"
                stroke="#ffffff"
                stroke-width="12"
                stroke-linecap="round"
              />
            </mask>
          </defs>
          <line
            x1="282"
            y1="268"
            x2="508"
            y2="104"
            stroke="#16f53b"
            stroke-width="3.6"
            stroke-dasharray="9 7"
            stroke-linecap="round"
            mask="url(#guano-route-mask)"
          />
        </svg>

        <!-- 7 Fábricas en Europa (escalan desde bottom center) -->
        <img
          v-for="spot in europeSpots"
          :key="`fab-${spot.id}`"
          :src="fabricaSvg"
          alt=""
          class="js-factory absolute z-20 w-[1.85%] h-auto -translate-x-1/2 -translate-y-full drop-shadow-sm"
          :style="{ left: `${spot.left}%`, top: `${spot.top}%` }"
        />

        <!-- 7 Trigos sanos en Europa (escalan desde bottom center) -->
        <img
          v-for="spot in europeSpots"
          :key="`healthy-${spot.id}`"
          :src="spot.healthy"
          alt=""
          class="js-wheat-healthy absolute z-20 w-[1.95%] h-auto -translate-x-1/2 -translate-y-full drop-shadow-sm"
          :style="{ left: `${spot.left}%`, top: `${spot.top}%` }"
        />

        <!-- 7 Trigos secos en Europa (escalan desde bottom center) -->
        <img
          v-for="spot in europeSpots"
          :key="`dry-${spot.id}`"
          :src="spot.dry"
          alt=""
          class="js-wheat-dry absolute z-20 w-[1.95%] h-auto -translate-x-1/2 -translate-y-full drop-shadow-sm"
          :style="{ left: `${spot.left}%`, top: `${spot.top}%` }"
        />

        <!-- === BUBBLES EUROPA (ZOOM IN) === -->
        <!-- Fase 1 (Fábricas): ⚙️⚙️⚙️ y 📈 -->
        <div
          class="js-map-bubble js-eu-b1 js-tail-right bubble-box absolute z-30 left-[42.8%] top-[13.5%] w-[6.2%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain -scale-x-100"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[20cqw] leading-none font-sans"
            >⚙️⚙️⚙️</span
          >
        </div>
        <div
          class="js-map-bubble js-eu-b1 js-tail-left bubble-box absolute z-30 left-[55.6%] top-[13.2%] w-[6.2%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[26cqw] leading-none font-sans"
            >📈</span
          >
        </div>

        <!-- Fase 2 (Trigo sano): 💲 y 📈 -->
        <div
          class="js-map-bubble js-eu-b2 js-tail-right bubble-box absolute z-30 left-[42.8%] top-[13.5%] w-[6.2%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain -scale-x-100"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[26cqw] leading-none font-sans"
            >💲</span
          >
        </div>
        <div
          class="js-map-bubble js-eu-b2 js-tail-left bubble-box absolute z-30 left-[55.6%] top-[13.2%] w-[6.2%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[26cqw] leading-none font-sans"
            >📈</span
          >
        </div>

        <!-- Fase 3 (Trigo seco / Crisis): 😨 ❗ y 🍽️ ❌ -->
        <div
          class="js-map-bubble js-eu-b3 js-tail-right bubble-box absolute z-30 left-[42.8%] top-[13.5%] w-[6.2%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain -scale-x-100"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[22cqw] leading-none font-sans"
            >😨 ❗</span
          >
        </div>
        <div
          class="js-map-bubble js-eu-b3 js-tail-left bubble-box absolute z-30 left-[55.6%] top-[13.2%] w-[6.2%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[22cqw] leading-none font-sans"
            >🍽️ ❌</span
          >
        </div>

        <!-- === BUBBLES PERÚ (permanecen visibles al hacer zoom out) === -->
        <div
          class="js-map-bubble js-peru-b js-tail-right bubble-box absolute z-30 left-[21.4%] top-[53.5%] w-[5.8%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain -scale-x-100"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[22cqw] leading-none font-sans"
            >🐦 🚢</span
          >
        </div>
        <div
          class="js-map-bubble js-peru-b js-tail-left bubble-box absolute z-30 left-[29.4%] top-[53.5%] w-[5.8%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[19cqw] leading-none font-sans"
            >💲💲💲</span
          >
        </div>

        <!-- === BUBBLES EUROPA (ZOOM OUT TRAS DRAWSVG): 😮‍💨 y 😁 === -->
        <div
          class="js-map-bubble js-eu-b4 js-tail-right bubble-box absolute z-30 left-[46.2%] top-[10.8%] w-[6.6%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain -scale-x-100"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[26cqw] leading-none font-sans"
            >😮‍💨</span
          >
        </div>
        <div
          class="js-map-bubble js-eu-b4 js-tail-left bubble-box absolute z-30 left-[54.6%] top-[14.2%] w-[6.6%] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[26cqw] leading-none font-sans"
            >😁</span
          >
        </div>
      </div>
    </div>

    <!-- =========================================================
         ESCENARIO D: JORGE BASADRE (ESTILO PROSPERIDAD FALAZ)
         ========================================================= -->
    <div
      class="js-basadre-stage absolute inset-0 z-40 bg-white flex flex-col items-center justify-center gap-8 px-6 pointer-events-none"
    >
      <div class="js-basadre-title text-center">
        <span
          class="font-sans font-semibold tracking-[0.25em] text-zinc-400 text-sm md:text-base uppercase block mb-2"
        >
          El historiador que bautizó esta etapa
        </span>
        <h2
          class="font-serif font-black text-5xl md:text-7xl text-[#1e293b] leading-tight"
        >
          Jorge Basadre
        </h2>
        <div
          class="w-24 h-1 bg-amber-500 mx-auto mt-5 rounded-full opacity-80"
        />
      </div>

      <div
        class="js-basadre-photo w-[68vw] max-w-[540px] overflow-hidden rounded-xl shadow-[0_18px_45px_rgba(15,23,42,0.22)] border border-zinc-200"
      >
        <img
          :src="jorgeBasadrePng"
          alt="Jorge Basadre"
          class="w-full h-auto block object-cover"
        />
      </div>
    </div>

    <!-- Velo blanco reutilizado para la entrada y el salto Islas -> Mapa Mundi -->
    <div
      class="js-white-veil absolute inset-0 z-50 bg-white pointer-events-none"
    />
  </section>
</template>

<style scoped>
/* Permite escalar el tamaño de los emojis proporcionalmente al ancho real de cada bubble */
.bubble-box {
  container-type: inline-size;
}

/* Lluvia infinita de dinero */
@keyframes money-fall {
  0% {
    transform: translate3d(0, -10vh, 0) rotate(-14deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translate3d(var(--drift, 0px), 118vh, 0) rotate(22deg);
    opacity: 0;
  }
}

.money-drop {
  animation-name: money-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}

/* Brincos de felicidad de la multitud */
@keyframes crowd-bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  45% {
    transform: translateY(calc(var(--jump, 20px) * -1));
  }
}

.crowd-jump {
  animation-name: crowd-bounce;
  animation-timing-function: cubic-bezier(0.35, 0, 0.25, 1);
  animation-iteration-count: infinite;
  will-change: transform;
}

/* Parallax horizontal infinito de las 3 capas de mar */
@keyframes sea-scroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.sea-loop {
  animation-name: sea-scroll;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}

.sea-slow {
  animation-duration: 36s;
}

.sea-mid {
  animation-duration: 22s;
}

.sea-fast {
  animation-duration: 13s;
}
</style>
