// src/composables/useScrollDeck.ts
import { ref } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

interface RegisteredScene {
  order: number;
  st: ScrollTrigger;
  labels: string[];
}

const scenes = ref<RegisteredScene[]>([]);
const checkpoints = ref<number[]>([]);
const currentIndex = ref(0);

let isScrolling = false;
let isProgrammaticScroll = false;
let snapGuardTimer: gsap.core.Tween | null = null;

export function useScrollDeck() {
  function registerScene(order: number, st: ScrollTrigger, labels: string[]) {
    scenes.value.push({ order, st, labels });
    scenes.value.sort((a, b) => a.order - b.order);
  }

  function rebuildCheckpoints() {
    ScrollTrigger.refresh();
    const points: number[] = [];

    for (const scene of scenes.value) {
      for (const label of scene.labels) {
        points.push(Math.round(scene.st.labelToScroll(label)));
      }
    }
    checkpoints.value = points;
  }

  // Reemplaza a 'labelsDirectional': funciona igual con el mouse,
  // pero se queda quieto cuando el movimiento viene del clicker/teclado
  function createDirectionalSnap(tl: gsap.core.Timeline) {
    return (value: number, self?: ScrollTrigger) => {
      if (isProgrammaticScroll) return value;

      const total = tl.duration();
      if (!total) return value;

      const points = Object.values(tl.labels)
        .map((time) => time / total)
        .sort((a, b) => a - b);

      const nearest = points.find((p) => Math.abs(p - value) < 0.02);
      if (nearest !== undefined) return nearest;

      const direction = self?.direction ?? 1;
      if (direction > 0) {
        return points.find((p) => p > value) ?? points[points.length - 1]!;
      }
      return [...points].reverse().find((p) => p < value) ?? points[0]!;
    };
  }

  // Mantiene sincronizado el índice si hiciste scroll manual antes de usar el teclado
  function syncCurrentIndex() {
    const y = window.scrollY;
    let closestIdx = 0;
    let minDist = Infinity;

    checkpoints.value.forEach((pos, idx) => {
      const dist = Math.abs(pos - y);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    currentIndex.value = closestIdx;
  }

  function goToStep(index: number) {
    const target = checkpoints.value[index];
    if (target === undefined || isScrolling) return;

    snapGuardTimer?.kill();
    isScrolling = true;
    isProgrammaticScroll = true;
    currentIndex.value = index;

    gsap.to(window, {
      scrollTo: { y: target, autoKill: false },
      duration: 0.75,
      ease: "power2.inOut",
      onComplete: () => {
        isScrolling = false;
        // Espera a que pase el evento scrollEnd de ScrollTrigger (~0.2s) antes de reactivar el snap
        snapGuardTimer = gsap.delayedCall(0.35, () => {
          isProgrammaticScroll = false;
        });
      },
    });
  }

  function handleKeydown(e: KeyboardEvent) {
    const nextKeys = ["ArrowRight", "ArrowDown", "PageDown", " "];
    const prevKeys = ["ArrowLeft", "ArrowUp", "PageUp"];

    if (!nextKeys.includes(e.key) && !prevKeys.includes(e.key)) return;
    e.preventDefault();

    if (isScrolling) return;
    syncCurrentIndex();

    if (nextKeys.includes(e.key)) {
      goToStep(Math.min(currentIndex.value + 1, checkpoints.value.length - 1));
    } else {
      goToStep(Math.max(currentIndex.value - 1, 0));
    }
  }

  return {
    registerScene,
    rebuildCheckpoints,
    createDirectionalSnap,
    handleKeydown,
    currentIndex,
    checkpoints,
  };
}
