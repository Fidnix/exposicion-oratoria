<!-- src/scenes/Scene03Rentismo.vue -->
<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from "vue";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { SplitText } from "gsap/SplitText";
import { useScrollDeck } from "@/composables/useScrollDeck";
import TitlePlaque from "@/components/ui/TitlePlaque.vue";

gsap.registerPlugin(DrawSVGPlugin, SplitText);

// Assets comunes
import mundoSvg from "@/assets/common/mundo.svg";
import bubbleChatPng from "@/assets/common/bubble-chat.png";

// Assets parte 3
import carSvgRaw from "@/assets/parte3/car.svg?raw";
import autopistaSvg from "@/assets/parte3/autopista.svg";
import ciudadNocheSvg from "@/assets/parte3/ciudad-noche.svg";
import personasSvg from "@/assets/parte3/personas.svg";
import dineroSvg from "@/assets/parte3/dinero.svg";
import gobiernoSvg from "@/assets/parte3/gobierno.svg";
import intermediariaSvg from "@/assets/parte3/intermediaria.svg";
import barcoSvg from "@/assets/parte3/barco.svg";

const props = defineProps<{
  order: number;
}>();

const { registerScene } = useScrollDeck();
const sectionEl = useTemplateRef<HTMLElement>("sectionRef");
const carContainerEl = useTemplateRef<HTMLElement>("carContainerRef");
const bullet1El = useTemplateRef<HTMLElement>("bullet1Ref");
const bullet2El = useTemplateRef<HTMLElement>("bullet2Ref");

let ctx: gsap.Context | null = null;
let split1: SplitText | null = null;
let split2: SplitText | null = null;

// Signos "?" distribuidos en pantalla para la lluvia inversa infinita
const questionMarks = [
  { id: 1, left: 7, size: 64, duration: 7.4, delay: -5.6, opacity: 0.45 },
  { id: 2, left: 16, size: 54, duration: 6.2, delay: -2.1, opacity: 0.4 },
  { id: 3, left: 23, size: 70, duration: 8.1, delay: -6.8, opacity: 0.5 },
  { id: 4, left: 34, size: 58, duration: 6.9, delay: -3.5, opacity: 0.42 },
  { id: 5, left: 41, size: 66, duration: 7.6, delay: -1.4, opacity: 0.48 },
  { id: 6, left: 51, size: 60, duration: 6.5, delay: -4.9, opacity: 0.44 },
  { id: 7, left: 58, size: 52, duration: 7.9, delay: -2.8, opacity: 0.38 },
  { id: 8, left: 66, size: 68, duration: 6.7, delay: -5.2, opacity: 0.46 },
  { id: 9, left: 75, size: 56, duration: 7.3, delay: -0.9, opacity: 0.4 },
  { id: 10, left: 82, size: 72, duration: 8.3, delay: -6.1, opacity: 0.5 },
  { id: 11, left: 90, size: 60, duration: 6.4, delay: -3.1, opacity: 0.42 },
  { id: 12, left: 12, size: 50, duration: 7.1, delay: -4.3, opacity: 0.36 },
  { id: 13, left: 29, size: 62, duration: 7.8, delay: -1.7, opacity: 0.45 },
  { id: 14, left: 46, size: 54, duration: 6.6, delay: -5.9, opacity: 0.4 },
  { id: 15, left: 71, size: 64, duration: 7.5, delay: -2.4, opacity: 0.44 },
  { id: 16, left: 95, size: 58, duration: 6.8, delay: -4.6, opacity: 0.38 },
];

// Zoom fijo hacia Perú (sin animación de zoom)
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
    // --- SPLITTEXT PARA BULLETS (separa los emojis para no romper Unicode) ---
    if (bullet1El.value) {
      split1 = SplitText.create(bullet1El.value, { type: "chars,words" });
    }
    if (bullet2El.value) {
      split2 = SplitText.create(bullet2El.value, { type: "chars,words" });
    }

    // --- ROTACIÓN INDEPENDIENTE DE LAS RUEDAS DEL CARRO (SVG INLINE) ---
    if (carContainerEl.value) {
      const wheels = carContainerEl.value.querySelectorAll(
        "#rear-wheel, #front-wheel",
      );
      if (wheels.length > 0) {
        gsap.to(wheels, {
          rotation: 360,
          duration: 0.55,
          ease: "none",
          repeat: -1,
          transformOrigin: "50% 50%",
        });
      }
    }

    // --- ESTADOS INICIALES ---
    gsap.set(sectionEl.value, { backgroundColor: "#ffffff" });

    // 1. Pregunta "¿Por qué el Perú no creció?" + signos "?"
    gsap.set(".js-q-title", { autoAlpha: 0, y: "45vh" });
    gsap.set(".js-q-item", { autoAlpha: 0, scale: 0.4 });

    // 2. Placa persistente "Estado rentista"
    gsap.set(".js-plaque", { autoAlpha: 0, y: "-18vh" });

    // 3. Mapa de Perú (ya con zoom aplicado, fuera por la derecha)
    gsap.set(".js-peru-stage", { autoAlpha: 0 });
    gsap.set(".js-peru-slide", { x: "115vw" });
    gsap.set(".js-peru-world", {
      ...cameraTo(28.4, 62.0, 4.5),
      transformOrigin: "50% 50%",
    });
    gsap.set(".js-peru-bubble.js-tail-right", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "80% 82%",
    });
    gsap.set(".js-peru-bubble.js-tail-left", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "20% 82%",
    });

    // 4. Autopista, ciudad de noche y carro con deuda
    gsap.set(".js-car-stage", { autoAlpha: 0 });
    gsap.set(".js-highway", { y: "120%", autoAlpha: 0 });
    gsap.set(".js-city", { y: "120%", autoAlpha: 0 });
    gsap.set(".js-car-group", { x: "-115vw", autoAlpha: 1 });
    gsap.set(".js-car-bubble", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "22% 84%",
    });

    // 5. Tributo indígena y abolición de la esclavitud
    gsap.set(".js-tributo-stage", { autoAlpha: 0 });
    gsap.set(".js-bullet-row", { x: 0, autoAlpha: 1 });
    gsap.set(".js-bullet-icon", { scale: 0, autoAlpha: 0 });
    if (split1?.chars) gsap.set(split1.chars, { autoAlpha: 0, y: 20 });
    if (split2?.chars) gsap.set(split2.chars, { autoAlpha: 0, y: 20 });
    gsap.set([".js-people-group", ".js-money-group"], {
      y: "55vh",
      autoAlpha: 0,
    });

    // 6. Sistema de consignaciones (gobierno, intermediaria, barco + flechas DrawSVG)
    gsap.set(".js-consig-stage", { autoAlpha: 0 });
    gsap.set(".js-consig-node", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "bottom center",
    });
    gsap.set(
      [
        ".js-arrow-green-1",
        ".js-arrow-green-1-head",
        ".js-arrow-green-2",
        ".js-arrow-green-2-head",
        ".js-arrow-red-1",
        ".js-arrow-red-1-head",
        ".js-arrow-red-2",
        ".js-arrow-red-2-head",
      ],
      { drawSVG: "0%" },
    );
    gsap.set(".js-consig-label", { autoAlpha: 0, y: 8 });

    // --- TIMELINE PRINCIPAL ---
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionEl.value,
        start: "top top",
        end: "+=900%",
        pin: true,
        scrub: 0.6,
        snap: {
          snapTo: "labelsDirectional",
          duration: { min: 0.25, max: 0.5 },
          ease: "power2.inOut",
        },
      },
    });

    // step-0: Lienzo blanco inicial (empalma con salida de Basadre)
    tl.addLabel("step-0")

      // step-1: Sube "¿Por qué el Perú no creció?" y brotan rápido los "?" (lluvia inversa infinita)
      .to(".js-q-title", {
        autoAlpha: 1,
        y: 0,
        duration: 0.75,
        ease: "power3.out",
      })
      .to(
        ".js-q-item",
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.35,
          stagger: 0.03,
          ease: "back.out(1.6)",
        },
        "<0.15",
      )
      .addLabel("step-1")

      // step-2: Texto y "?" se van arriba rápido y consecutivo -> fondo celeste -> mapa Perú (zoom fijo) entra de derecha a izquierda + bubbles + placa "Estado rentista"
      .to(".js-q-title", {
        y: "-95vh",
        autoAlpha: 0,
        duration: 0.45,
        ease: "power3.in",
      })
      .to(
        ".js-q-item",
        {
          y: "-115vh",
          autoAlpha: 0,
          duration: 0.4,
          stagger: 0.02,
          ease: "power2.in",
        },
        "<0.08",
      )
      .to(
        sectionEl.value,
        {
          backgroundColor: "#38e8ff",
          duration: 0.6,
          ease: "power2.inOut",
        },
        ">-0.15",
      )
      .set(".js-peru-stage", { autoAlpha: 1 })
      .to(
        ".js-plaque",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
        },
        "<0.1",
      )
      .to(
        ".js-peru-slide",
        {
          x: 0,
          duration: 0.95,
          ease: "power3.out",
        },
        "<0.05",
      )
      .to(
        ".js-peru-bubble",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.5,
          stagger: 0.14,
          ease: "back.out(1.45)",
        },
        ">-0.15",
      )
      .addLabel("step-2")

      // step-3: Bubbles 1->0, mapa sale a la derecha, fondo a #1A082D -> suben autopista y ciudad -> entra carro desde izquierda + bubble 😎
      .to(".js-peru-bubble", {
        scale: 0,
        autoAlpha: 0,
        duration: 0.35,
        stagger: 0.06,
        ease: "back.in(1.2)",
      })
      .to(
        ".js-peru-slide",
        {
          x: "115vw",
          duration: 0.85,
          ease: "power3.in",
        },
        "<0.1",
      )
      .to(
        sectionEl.value,
        {
          backgroundColor: "#1A082D",
          duration: 0.7,
          ease: "power2.inOut",
        },
        "<0.2",
      )
      .set(".js-peru-stage", { autoAlpha: 0 })
      .set(".js-car-stage", { autoAlpha: 1 })
      .to(".js-highway", {
        y: "0%",
        autoAlpha: 1,
        duration: 0.65,
        ease: "power3.out",
      })
      .to(
        ".js-city",
        {
          y: "0%",
          autoAlpha: 1,
          duration: 0.75,
          ease: "power3.out",
        },
        "<0.18",
      )
      .to(
        ".js-car-group",
        {
          x: 0,
          duration: 1.0,
          ease: "power3.out",
        },
        ">-0.15",
      )
      .to(
        ".js-car-bubble",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.45,
          ease: "back.out(1.5)",
        },
        ">-0.15",
      )
      .addLabel("step-3")

      // step-4: Carro sale a la derecha -> bajan ciudad y autopista -> fondo gris oscuro -> SplitText bullets
      .to(".js-car-bubble", {
        scale: 0,
        autoAlpha: 0,
        duration: 0.25,
        ease: "back.in(1.2)",
      })
      .to(".js-car-group", {
        x: "120vw",
        duration: 0.85,
        ease: "power3.in",
      })
      .to([".js-city", ".js-highway"], {
        y: "120%",
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.in",
      })
      .to(
        sectionEl.value,
        {
          backgroundColor: "#2e2e2e",
          duration: 0.6,
          ease: "power2.inOut",
        },
        "<0.15",
      )
      .set(".js-car-stage", { autoAlpha: 0 })
      .set(".js-tributo-stage", { autoAlpha: 1 })
      .to(".js-bullet-icon-1", {
        scale: 1,
        autoAlpha: 1,
        duration: 0.35,
        ease: "back.out(1.6)",
      })
      .to(
        split1?.chars ?? [],
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.025,
          ease: "power2.out",
        },
        "<0.05",
      )
      .to(
        ".js-bullet-icon-2",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.35,
          ease: "back.out(1.6)",
        },
        ">0.05",
      )
      .to(
        split2?.chars ?? [],
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.02,
          ease: "power2.out",
        },
        "<0.05",
      )
      .addLabel("step-4")

      // step-5: Suben personas.svg + flecha verde arriba, luego dinero.svg + flecha roja abajo
      .to(".js-people-group", {
        y: 0,
        autoAlpha: 1,
        duration: 0.7,
        ease: "power3.out",
      })
      .to(
        ".js-money-group",
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "power3.out",
        },
        ">0.12",
      )
      .addLabel("step-5")

      // step-6: Bullets salen a la izquierda y gráficos bajan secuencialmente -> escalado 0->1 gobierno, intermediaria y barco
      .to(".js-bullet-row", {
        x: "-110vw",
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.in",
      })
      .to(
        [".js-people-group", ".js-money-group"],
        {
          y: "55vh",
          autoAlpha: 0,
          duration: 0.55,
          stagger: 0.15,
          ease: "power2.in",
        },
        "<0.1",
      )
      .set(".js-tributo-stage", { autoAlpha: 0 })
      .set(".js-consig-stage", { autoAlpha: 1 })
      .to(".js-consig-node", {
        scale: 1,
        autoAlpha: 1,
        duration: 0.55,
        stagger: 0.18,
        ease: "back.out(1.45)",
      })
      .addLabel("step-6")

      // step-7: Flechas verdes y rojas con DrawSVG + sus textos
      .to(".js-arrow-green-1", {
        drawSVG: "100%",
        duration: 0.5,
        ease: "power2.out",
      })
      .to(
        ".js-arrow-green-1-head",
        { drawSVG: "100%", duration: 0.2, ease: "power2.out" },
        ">-0.05",
      )
      .to(".js-label-guano-1", { autoAlpha: 1, y: 0, duration: 0.35 }, "<")
      .to(
        ".js-arrow-green-2",
        { drawSVG: "100%", duration: 0.5, ease: "power2.out" },
        ">0.05",
      )
      .to(
        ".js-arrow-green-2-head",
        { drawSVG: "100%", duration: 0.2, ease: "power2.out" },
        ">-0.05",
      )
      .to(".js-label-guano-2", { autoAlpha: 1, y: 0, duration: 0.35 }, "<")
      .to(
        ".js-arrow-red-1",
        { drawSVG: "100%", duration: 0.5, ease: "power2.out" },
        ">0.1",
      )
      .to(
        ".js-arrow-red-1-head",
        { drawSVG: "100%", duration: 0.2, ease: "power2.out" },
        ">-0.05",
      )
      .to(".js-label-ventas", { autoAlpha: 1, y: 0, duration: 0.35 }, "<")
      .to(
        ".js-arrow-red-2",
        { drawSVG: "100%", duration: 0.5, ease: "power2.out" },
        ">0.05",
      )
      .to(
        ".js-arrow-red-2-head",
        { drawSVG: "100%", duration: 0.2, ease: "power2.out" },
        ">-0.05",
      )
      .to(".js-label-interes", { autoAlpha: 1, y: 0, duration: 0.35 }, "<")
      .addLabel("step-7")

      // step-8: DrawSVG inverso en flechas, fade out textos, escala 1->0 elementos, placa sube y fondo vuelve a blanco
      .to(".js-consig-label", {
        autoAlpha: 0,
        duration: 0.35,
        ease: "power2.in",
      })
      .to(
        [
          ".js-arrow-green-1-head",
          ".js-arrow-green-2-head",
          ".js-arrow-red-1-head",
          ".js-arrow-red-2-head",
        ],
        { drawSVG: "0%", duration: 0.2, ease: "power2.in" },
        "<",
      )
      .to(
        [
          ".js-arrow-green-1",
          ".js-arrow-green-2",
          ".js-arrow-red-1",
          ".js-arrow-red-2",
        ],
        { drawSVG: "0%", duration: 0.5, ease: "power2.in" },
        "<0.05",
      )
      .to(
        ".js-consig-node",
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: "back.in(1.2)",
        },
        ">-0.15",
      )
      .to(
        ".js-plaque",
        {
          y: "-25vh",
          autoAlpha: 0,
          duration: 0.5,
          ease: "power3.in",
        },
        "<0.1",
      )
      .to(
        sectionEl.value,
        {
          backgroundColor: "#ffffff",
          duration: 0.65,
          ease: "power2.inOut",
        },
        "<0.1",
      )
      .set(".js-consig-stage", { autoAlpha: 0 })
      .addLabel("step-8");

    if (tl.scrollTrigger) {
      // Omitimos "step-0" para continuar sin clic extra tras la salida blanca de Scene02Contexto.
      // Si pruebas Scene03Rentismo sola, agrega "step-0" al inicio.
      registerScene(props.order, tl.scrollTrigger, [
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

onUnmounted(() => {
  split1?.revert();
  split2?.revert();
  ctx?.revert();
});
</script>

<template>
  <section
    ref="sectionRef"
    class="relative h-screen w-full overflow-hidden select-none font-serif"
  >
    <!-- =========================================================
         PLACA DE TÍTULO PERSISTENTE ("Estado rentista")
         ========================================================= -->
    <div
      class="js-plaque absolute top-[3.5vh] inset-x-0 z-40 flex justify-center pointer-events-none"
    >
      <TitlePlaque>
        <span
          class="block text-3xl sm:text-4xl md:text-5xl leading-tight whitespace-nowrap"
        >
          Estado rentista
        </span>
      </TitlePlaque>
    </div>

    <!-- =========================================================
         BLOQUE 1: ¿POR QUÉ EL PERÚ NO CRECIÓ? + LLUVIA INVERSA DE "?"
         ========================================================= -->
    <div
      class="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
    >
      <!-- Lluvia inversa infinita de signos "?" -->
      <div class="absolute inset-0 overflow-hidden">
        <div
          v-for="q in questionMarks"
          :key="q.id"
          class="js-q-item absolute inset-y-0"
          :style="{ left: `${q.left}%` }"
        >
          <span
            class="question-rise block font-sans font-semibold text-zinc-400"
            :style="{
              fontSize: `${q.size}px`,
              animationDuration: `${q.duration}s`,
              animationDelay: `${q.delay}s`,
              '--q-opacity': q.opacity,
            }"
          >
            ?
          </span>
        </div>
      </div>

      <!-- Título estilo Jorge Basadre / Prosperidad falaz -->
      <div class="js-q-title relative z-10 text-center px-6">
        <span
          class="font-sans font-semibold tracking-[0.25em] text-zinc-400 text-sm md:text-base uppercase block mb-3"
        >
          La gran paradoja económica
        </span>
        <h2
          class="font-serif font-black text-5xl sm:text-6xl md:text-8xl text-[#1e293b] leading-tight"
        >
          ¿Por qué el Perú no creció?
        </h2>
        <div
          class="w-24 h-1 bg-amber-500 mx-auto mt-6 rounded-full opacity-80"
        />
      </div>
    </div>

    <!-- =========================================================
         BLOQUE 2: MAPA DE PERÚ (ZOOM IN FIJO, DESPLAZA DER -> IZQ)
         ========================================================= -->
    <div
      class="js-peru-stage absolute inset-0 z-20 flex items-center justify-center overflow-hidden pointer-events-none"
    >
      <div
        class="js-peru-slide relative w-full h-full flex items-center justify-center will-change-transform"
      >
        <div class="js-peru-world relative w-[96vw] max-w-[1680px]">
          <img :src="mundoSvg" alt="Mapa de Perú" class="w-full h-auto block" />

          <!-- Bubble izquierdo: ♾️ -->
          <div
            class="js-peru-bubble js-tail-right bubble-box absolute z-30 left-[21.0%] top-[53.5%] w-[6.0%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain -scale-x-100"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[28cqw] leading-none font-sans text-zinc-600"
            >
              ♾️
            </span>
          </div>

          <!-- Bubble derecho: 🤑 -->
          <div
            class="js-peru-bubble js-tail-left bubble-box absolute z-30 left-[29.4%] top-[53.5%] w-[6.0%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[26cqw] leading-none font-sans"
            >
              🤑
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================
         BLOQUE 3: AUTOPISTA INFINITA + CIUDAD NOCHE + CARRO CON DEUDA
         ========================================================= -->
    <div class="js-car-stage absolute inset-0 z-20 pointer-events-none">
      <!-- Ciudad de noche apoyada justo detrás de la vereda de la autopista -->
      <div
        class="js-city absolute inset-x-0 bottom-[19.5vh] z-10 h-[56vh] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_100%)]"
      >
        <img
          :src="ciudadNocheSvg"
          alt="Ciudad de noche"
          class="w-full h-full object-cover object-bottom"
        />
      </div>

      <!-- Autopista infinita sin cortes (2 copias al 50% c/u) -->
      <div
        class="js-highway absolute inset-x-0 bottom-0 z-20 h-[20vh] overflow-hidden"
      >
        <div class="highway-loop flex w-[200%] h-full">
          <img
            :src="autopistaSvg"
            alt=""
            class="w-1/2 h-full object-fill shrink-0"
          />
          <img
            :src="autopistaSvg"
            alt=""
            class="w-1/2 h-full object-fill shrink-0"
          />
        </div>
      </div>

      <!-- Carro + bola de acero sobre el asfalto + Bubble 😎 sobre el techo -->
      <div
        class="js-car-group absolute inset-x-0 bottom-[2.5vh] z-30 flex items-end justify-center will-change-transform"
      >
        <div class="relative w-[78vw] max-w-[960px]">
          <!-- Bubble 😎 posicionado aprovechando el margen superior del SVG del carro -->
          <div
            class="js-car-bubble bubble-box absolute right-[8%] -top-[2%] z-20 w-[26%] min-w-[170px] max-w-[270px] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain drop-shadow-lg"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[28cqw] leading-none font-sans"
            >
              😎
            </span>
          </div>

          <!-- SVG inline del carro con cadena (#rear-wheel y #front-wheel) -->
          <div
            ref="carContainerRef"
            class="car-svg-host w-full"
            v-html="carSvgRaw"
          />
        </div>
      </div>
    </div>

    <!-- =========================================================
         BLOQUE 4: TRIBUTO INDÍGENA + ABOLICIÓN DE LA ESCLAVITUD
         ========================================================= -->
    <div
      class="js-tributo-stage absolute inset-0 z-20 flex flex-col justify-between px-[8vw] pt-[20vh] pb-[9vh] pointer-events-none"
    >
      <!-- Bullets animados con SplitText -->
      <ul class="flex flex-col gap-6 font-sans text-zinc-100">
        <li
          class="js-bullet-row flex items-center gap-5 text-3xl sm:text-4xl md:text-5xl font-medium"
        >
          <span
            class="js-bullet-icon js-bullet-icon-1 inline-block text-4xl md:text-5xl"
            >❌</span
          >
          <span ref="bullet1Ref">Tributo indígena</span>
        </li>
        <li
          class="js-bullet-row flex items-center gap-5 text-3xl sm:text-4xl md:text-5xl font-medium"
        >
          <span
            class="js-bullet-icon js-bullet-icon-2 inline-block text-4xl md:text-5xl"
            >🟢</span
          >
          <span ref="bullet2Ref">Abolición de la esclavitud</span>
        </li>
      </ul>

      <!-- Gráficos inferiores: personas + flecha verde | dinero + flecha roja -->
      <div
        class="flex items-end justify-between gap-8 max-w-[1150px] w-full mx-auto"
      >
        <!-- Grupo 1: Personas + Flecha verde arriba -->
        <div class="js-people-group flex items-center gap-6 md:gap-10">
          <img
            :src="personasSvg"
            alt="Población"
            class="h-[22vh] md:h-[26vh] w-auto object-contain drop-shadow-lg"
          />
          <svg
            viewBox="0 0 120 140"
            class="h-[20vh] md:h-[24vh] w-auto drop-shadow-lg"
            aria-label="Flecha verde hacia arriba"
          >
            <polygon
              points="60,8 112,68 80,68 80,132 40,132 40,68 8,68"
              fill="#68ff5c"
            />
          </svg>
        </div>

        <!-- Grupo 2: Dinero + Flecha roja abajo -->
        <div class="js-money-group flex items-center gap-6 md:gap-10">
          <img
            :src="dineroSvg"
            alt="Fuga de dinero"
            class="h-[22vh] md:h-[26vh] w-auto object-contain drop-shadow-lg"
          />
          <svg
            viewBox="0 0 120 140"
            class="h-[20vh] md:h-[24vh] w-auto drop-shadow-lg"
            aria-label="Flecha roja hacia abajo"
          >
            <polygon
              points="40,8 80,8 80,72 112,72 60,132 8,72 40,72"
              fill="#ff2b2b"
            />
          </svg>
        </div>
      </div>
    </div>

    <!-- =========================================================
         BLOQUE 5: SISTEMA DE CONSIGNACIONES (DRAWSVG)
         ========================================================= -->
    <div
      class="js-consig-stage absolute inset-0 z-20 flex items-center justify-center pt-[10vh] px-[5vw] pointer-events-none"
    >
      <div class="relative w-full max-w-[1120px] aspect-[16/9]">
        <!-- Overlay SVG de flechas curvas verdes y rojas con DrawSVG -->
        <svg
          viewBox="0 0 1000 560"
          class="absolute inset-0 z-20 w-full h-full overflow-visible"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <!-- Flecha verde 1: Gobierno -> Intermediaria -->
          <path
            class="js-arrow-green-1"
            d="M 195 190 Q 335 82 448 188"
            stroke="#39ff14"
            stroke-width="11"
          />
          <path
            class="js-arrow-green-1-head"
            d="M 412 184 L 452 192 L 444 150"
            stroke="#39ff14"
            stroke-width="11"
          />

          <!-- Flecha verde 2: Intermediaria -> Barco -->
          <path
            class="js-arrow-green-2"
            d="M 548 190 Q 695 82 825 186"
            stroke="#39ff14"
            stroke-width="11"
          />
          <path
            class="js-arrow-green-2-head"
            d="M 788 182 L 830 190 L 822 148"
            stroke="#39ff14"
            stroke-width="11"
          />

          <!-- Flecha roja 1: Barco -> Intermediaria -->
          <path
            class="js-arrow-red-1"
            d="M 835 378 Q 665 485 504 384"
            stroke="#ef1414"
            stroke-width="11"
          />
          <path
            class="js-arrow-red-1-head"
            d="M 542 382 L 498 380 L 512 420"
            stroke="#ef1414"
            stroke-width="11"
          />

          <!-- Flecha roja 2: Intermediaria -> Gobierno -->
          <path
            class="js-arrow-red-2"
            d="M 475 390 Q 260 545 125 392"
            stroke="#ef1414"
            stroke-width="11"
          />
          <path
            class="js-arrow-red-2-head"
            d="M 160 398 L 120 386 L 116 428"
            stroke="#ef1414"
            stroke-width="11"
          />
        </svg>

        <!-- Textos sobre/debajo de las flechas -->
        <span
          class="js-consig-label js-label-guano-1 absolute left-[26%] top-[6%] z-30 font-sans text-3xl md:text-4xl font-semibold text-zinc-100"
        >
          guano
        </span>
        <span
          class="js-consig-label js-label-guano-2 absolute left-[62%] top-[6%] z-30 font-sans text-3xl md:text-4xl font-semibold text-zinc-100"
        >
          guano
        </span>
        <span
          class="js-consig-label js-label-ventas absolute left-[57%] bottom-[7%] z-30 flex items-center gap-3 font-sans text-3xl md:text-4xl font-semibold text-zinc-100"
        >
          <span>❌</span>
          <span>ventas</span>
        </span>
        <span
          class="js-consig-label js-label-interes absolute left-[21%] bottom-[2%] z-30 flex items-center gap-3 font-sans text-3xl md:text-4xl font-semibold text-zinc-100"
        >
          <span>⬆️</span>
          <span>i%</span>
        </span>

        <!-- 3 Nodos gráficos (escalan de 0 a 1 desde bottom center) -->
        <div
          class="absolute inset-x-0 top-[35%] z-10 flex items-end justify-between px-[4%]"
        >
          <img
            :src="gobiernoSvg"
            alt="Gobierno"
            class="js-consig-node w-[19%] max-w-[200px] h-auto object-contain drop-shadow-lg"
          />
          <img
            :src="intermediariaSvg"
            alt="Intermediaria"
            class="js-consig-node w-[19%] max-w-[200px] h-auto object-contain drop-shadow-lg"
          />
          <img
            :src="barcoSvg"
            alt="Barco mercante"
            class="js-consig-node w-[22%] max-w-[230px] h-auto object-contain drop-shadow-lg"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bubble-box {
  container-type: inline-size;
}

/* Asegura que el SVG inline del carro escale al ancho del contenedor */
.car-svg-host :deep(svg) {
  width: 100%;
  height: auto;
  display: block;
}

/* Lluvia inversa infinita de signos "?" (independiente del scroll) */
@keyframes question-float-up {
  0% {
    transform: translate3d(0, 108vh, 0);
    opacity: 0;
  }
  12% {
    opacity: var(--q-opacity, 0.45);
  }
  88% {
    opacity: var(--q-opacity, 0.45);
  }
  100% {
    transform: translate3d(0, -14vh, 0);
    opacity: 0;
  }
}

.question-rise {
  animation-name: question-float-up;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}

/* Autopista infinita (desplaza a la izquierda para que el carro parezca avanzar a la derecha) */
@keyframes highway-scroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.highway-loop {
  animation: highway-scroll 2s linear infinite;
  will-change: transform;
}
</style>
