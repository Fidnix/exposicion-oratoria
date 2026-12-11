<!-- src/scenes/Scene05Cierre.vue -->
<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from "vue";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useScrollDeck } from "@/composables/useScrollDeck";
import georgeJpeg from "@/assets/parte5/george.jpeg";

gsap.registerPlugin(SplitText);

const props = defineProps<{
  order: number;
}>();

const { registerScene } = useScrollDeck();
const sectionEl = useTemplateRef<HTMLElement>("sectionRef");
const quoteEl = useTemplateRef<HTMLElement>("quoteRef");

let ctx: gsap.Context | null = null;
let splitQuote: SplitText | null = null;

onMounted(() => {
  if (!sectionEl.value) return;

  ctx = gsap.context(() => {
    if (quoteEl.value) {
      splitQuote = SplitText.create(quoteEl.value, { type: "words" });
    }

    // Estados iniciales sobre lienzo blanco
    gsap.set(".js-closing-title", { autoAlpha: 0, y: 24, scale: 0.96 });
    gsap.set(splitQuote?.words ?? [], { autoAlpha: 0, y: 18 });
    gsap.set(".js-quote-author", { autoAlpha: 0, y: 12 });
    gsap.set(".js-george-photo", { autoAlpha: 0, y: 20 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionEl.value,
        start: "top top",
        end: "+=240%",
        pin: true,
        scrub: 0.6,
        snap: {
          snapTo: "labelsDirectional",
          duration: { min: 0.25, max: 0.5 },
          ease: "power2.inOut",
        },
      },
    });

    // step-0: Lienzo blanco inicial (empalma con Scene04)
    tl.addLabel("step-0")

      // step-1: Aparece "Reflexión y conclusión" centrado (estilo Basadre)
      .to(".js-closing-title", {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.75,
        ease: "power3.out",
      })
      .addLabel("step-1")

      // step-2: Título sube, entran las palabras de la cita con SplitText y fade-in de George atrás
      .to(".js-closing-title", {
        y: "-32vh",
        scale: 0.76,
        duration: 0.9,
        ease: "power3.inOut",
      })
      .to(
        ".js-george-photo",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.95,
          ease: "power2.out",
        },
        "<0.25",
      )
      .to(
        splitQuote?.words ?? [],
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.055,
          ease: "power2.out",
        },
        "<0.1",
      )
      .to(
        ".js-quote-author",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          ease: "power2.out",
        },
        ">-0.15",
      )
      .addLabel("step-2");

    if (tl.scrollTrigger) {
      // Omitimos "step-0" para entrar directo con un clic desde el fondo blanco anterior.
      // Si la pruebas aislada, agrega "step-0" al arreglo.
      registerScene(props.order, tl.scrollTrigger, ["step-1", "step-2"]);
    }
  }, sectionEl.value);
});

onUnmounted(() => {
  splitQuote?.revert();
  ctx?.revert();
});
</script>

<template>
  <section
    ref="sectionRef"
    class="relative h-screen w-full overflow-hidden bg-white select-none flex items-center justify-center"
  >
    <!-- Título principal (inicia centrado y sube en step-2) -->
    <div class="js-closing-title relative z-30 text-center px-6">
      <span
        class="font-sans font-semibold tracking-[0.25em] text-zinc-400 text-sm md:text-base uppercase block mb-3"
      >
        Lección de nuestra historia
      </span>
      <h2
        class="font-serif font-black text-5xl sm:text-6xl md:text-7xl text-[#1e293b] leading-tight"
      >
        Reflexión y conclusión
      </h2>
      <div class="w-24 h-1 bg-amber-500 mx-auto mt-5 rounded-full opacity-80" />
    </div>

    <!-- Retrato de George Santayana (z-10 atrás del texto y flippeado horizontalmente) -->
    <div
      class="js-george-photo pointer-events-none absolute bottom-0 left-0 z-10 w-[52vw] max-w-[460px] min-w-[260px]"
    >
      <img
        :src="georgeJpeg"
        alt="George Santayana"
        class="w-full h-auto block -scale-x-100 mix-blend-multiply"
      />
    </div>

    <!-- Cita de George Santayana (z-20 por encima de la imagen) -->
    <div
      class="pointer-events-none absolute inset-x-0 top-[34vh] z-20 flex justify-end px-[7vw] md:px-[9vw]"
    >
      <figure class="w-full max-w-[680px] text-left">
        <blockquote
          ref="quoteRef"
          class="font-serif font-bold text-3xl sm:text-4xl md:text-[3.1rem] text-[#1e293b] leading-[1.22] tracking-tight"
        >
          “Aquellos que no pueden recordar el pasado están condenados a
          repetirlo”
        </blockquote>
        <figcaption
          class="js-quote-author mt-6 font-sans text-2xl sm:text-3xl font-medium text-zinc-500"
        >
          — George Santayana
        </figcaption>
      </figure>
    </div>
  </section>
</template>
