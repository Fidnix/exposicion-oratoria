<!-- src/scenes/Scene04Presupuesto.vue -->
<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from "vue";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { SplitText } from "gsap/SplitText";
import { useScrollDeck } from "@/composables/useScrollDeck";
import TitlePlaque from "@/components/ui/TitlePlaque.vue";

// Assets comunes
import mundoSvg from "@/assets/common/mundo.svg";
import bubbleChatPng from "@/assets/common/bubble-chat.png";
import gobiernoCommonSvg from "@/assets/common/gobierno.svg";

// Assets parte 4
import gobiernoBarSvg from "@/assets/parte4/gobierno.svg";
import trenSvg from "@/assets/parte4/tren.svg";
import dineroSvg from "@/assets/parte4/dinero.svg";
import graduacionSvg from "@/assets/parte4/graduacion.svg";
import fabricaSvg from "@/assets/parte4/fabrica.svg";
import sacoDineroSvg from "@/assets/parte4/saco-dinero.svg";
import balanzaSvgRaw from "@/assets/parte4/balanza.svg?raw";
import monedaRotaSvgRaw from "@/assets/parte4/moneda-rota.svg?raw";

gsap.registerPlugin(DrawSVGPlugin, SplitText);

const props = defineProps<{
  order: number;
}>();

const { registerScene } = useScrollDeck();
const sectionEl = useTemplateRef<HTMLElement>("sectionRef");
const budgetTitleEl = useTemplateRef<HTMLElement>("budgetTitleRef");
const stateTitleEl = useTemplateRef<HTMLElement>("stateTitleRef");
const debtTitleEl = useTemplateRef<HTMLElement>("debtTitleRef");
const scaleHostEl = useTemplateRef<HTMLElement>("scaleHostRef");
const coinHostEl = useTemplateRef<HTMLElement>("coinHostRef");

let ctx: gsap.Context | null = null;
let splitBudget: SplitText | null = null;
let splitState: SplitText | null = null;
let splitDebt: SplitText | null = null;

// =========================================================
// DATOS: GRÁFICA DE PRESUPUESTO (5 EJES)
// =========================================================
interface BudgetBar {
  id: string;
  label: string;
  icon: string;
  ghost: number;
  real: number;
  over: boolean;
}

const budgetBars: BudgetBar[] = [
  {
    id: "estado",
    label: "Aparato estatal",
    icon: gobiernoBarSvg,
    ghost: 0.46,
    real: 0.9,
    over: true,
  },
  {
    id: "trenes",
    label: "Ferrocarriles",
    icon: trenSvg,
    ghost: 0.48,
    real: 0.8,
    over: true,
  },
  {
    id: "deuda",
    label: "Deuda externa",
    icon: dineroSvg,
    ghost: 0.42,
    real: 0.96,
    over: true,
  },
  {
    id: "educacion",
    label: "Educación",
    icon: graduacionSvg,
    ghost: 0.68,
    real: 0.24,
    over: false,
  },
  {
    id: "industria",
    label: "Industria",
    icon: fabricaSvg,
    ghost: 0.68,
    real: 0.36,
    over: false,
  },
];

// =========================================================
// DATOS: ÁRBOL DEL APARATO ESTATAL
// =========================================================
const NODE_R = 25;

const treeNodes = [
  { id: "n0", x: 500, y: 65 },
  { id: "n1", x: 405, y: 195 },
  { id: "n2", x: 595, y: 195 },
  { id: "n3", x: 325, y: 335 },
  { id: "n4", x: 485, y: 335 },
  { id: "n5", x: 675, y: 335 },
  { id: "n6", x: 240, y: 475 },
  { id: "n7", x: 565, y: 475 },
  { id: "n8", x: 755, y: 475 },
];

const edgePairs: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [3, 6],
  [4, 7],
  [5, 8],
];

const treeEdges = edgePairs.map(([fromIdx, toIdx], idx) => {
  const from = treeNodes[fromIdx]!;
  const to = treeNodes[toIdx]!;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;

  const x1 = from.x + ux * (NODE_R + 2);
  const y1 = from.y + uy * (NODE_R + 2);
  const x2 = to.x - ux * (NODE_R + 4);
  const y2 = to.y - uy * (NODE_R + 4);

  const angle = Math.atan2(dy, dx);
  const headLen = 14;
  const spread = 0.56;
  const hx1 = x2 - headLen * Math.cos(angle - spread);
  const hy1 = y2 - headLen * Math.sin(angle - spread);
  const hx2 = x2 - headLen * Math.cos(angle + spread);
  const hy2 = y2 - headLen * Math.sin(angle + spread);

  return {
    id: `edge-${idx}`,
    lineD: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    headD: `M ${hx1.toFixed(1)} ${hy1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${hx2.toFixed(1)} ${hy2.toFixed(1)}`,
  };
});

// =========================================================
// DATOS: FERROCARRILES SOBRE PERÚ (COORDENADAS % EN mundo.svg)
// =========================================================
const peruTrains = [
  {
    id: "t1",
    left: 27.6,
    top: 59.8,
    bubbleLeft: 28.4,
    bubbleTop: 55.9,
    flipped: false,
  },
  {
    id: "t2",
    left: 27.3,
    top: 63.1,
    bubbleLeft: 23.0,
    bubbleTop: 59.3,
    flipped: true,
  },
  {
    id: "t3",
    left: 29.0,
    top: 65.8,
    bubbleLeft: 29.7,
    bubbleTop: 62.1,
    flipped: false,
  },
];

// =========================================================
// DATOS: MULTITUD TEMBLANDO (PALACIO EN CRISIS 1870)
// =========================================================
const tremblingCrowd = [
  {
    id: 1,
    left: -4,
    size: 17,
    bottom: -10,
    shake: 6,
    duration: 0.24,
    delay: 0.0,
  },
  {
    id: 2,
    left: 6,
    size: 19,
    bottom: -9,
    shake: 8,
    duration: 0.2,
    delay: -0.08,
  },
  {
    id: 3,
    left: 17,
    size: 16,
    bottom: -12,
    shake: 5,
    duration: 0.27,
    delay: -0.15,
  },
  {
    id: 4,
    left: 26,
    size: 15,
    bottom: -13,
    shake: 7,
    duration: 0.22,
    delay: -0.04,
  },
  {
    id: 5,
    left: 37,
    size: 20,
    bottom: -10,
    shake: 8,
    duration: 0.19,
    delay: -0.12,
  },
  {
    id: 6,
    left: 50,
    size: 17,
    bottom: -12,
    shake: 6,
    duration: 0.25,
    delay: -0.06,
  },
  {
    id: 7,
    left: 59,
    size: 18,
    bottom: -11,
    shake: 7,
    duration: 0.21,
    delay: -0.17,
  },
  {
    id: 8,
    left: 70,
    size: 16,
    bottom: -13,
    shake: 5,
    duration: 0.26,
    delay: -0.09,
  },
  {
    id: 9,
    left: 79,
    size: 18,
    bottom: -10,
    shake: 8,
    duration: 0.2,
    delay: -0.03,
  },
  {
    id: 10,
    left: 89,
    size: 19,
    bottom: -9,
    shake: 6,
    duration: 0.23,
    delay: -0.14,
  },
];

// Helper de cámara para centrar (px%, py%) de mundo.svg al hacer zoom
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
    // --- SPLITTEXT (WORDS) ---
    if (budgetTitleEl.value) {
      splitBudget = SplitText.create(budgetTitleEl.value, { type: "words" });
    }
    if (stateTitleEl.value) {
      splitState = SplitText.create(stateTitleEl.value, { type: "words" });
    }
    if (debtTitleEl.value) {
      splitDebt = SplitText.create(debtTitleEl.value, { type: "words" });
    }

    // Referencias internas de balanza.svg y moneda-rota.svg
    const scaleBeam = scaleHostEl.value?.querySelector("#scale-beam") ?? null;
    const panLeft = scaleHostEl.value?.querySelector("#pan-left") ?? null;
    const panRight = scaleHostEl.value?.querySelector("#pan-right") ?? null;
    const pansInsideBeam = !!(
      scaleBeam &&
      panLeft &&
      scaleBeam.contains(panLeft)
    );

    const coinLeft = coinHostEl.value?.querySelector("#coin-left") ?? null;
    const coinRight = coinHostEl.value?.querySelector("#coin-right") ?? null;

    // --- ESTADOS INICIALES ---
    gsap.set(sectionEl.value, { backgroundColor: "#ffffff" });
    gsap.set(".js-white-overlay", { autoAlpha: 0 });

    // Encabezados Basadre (Presupuesto, Aparato estatal, Pago de deudas)
    gsap.set(".js-header-stage", { autoAlpha: 1 });
    gsap.set(".js-title-budget-meta", { autoAlpha: 0, y: -16 });
    gsap.set(splitBudget?.words ?? [], { autoAlpha: 0, y: -32 });
    gsap.set(".js-title-state-meta", { autoAlpha: 0, y: 16 });
    gsap.set(splitState?.words ?? [], { autoAlpha: 0, y: 32 });
    gsap.set(".js-title-debt-meta", { autoAlpha: 0, y: -16 });
    gsap.set(splitDebt?.words ?? [], { autoAlpha: 0, y: -32 });
    gsap.set(".js-title-underline", {
      scaleX: 0,
      transformOrigin: "center center",
    });

    // Placa superior (Ferrocarriles / 1870)
    gsap.set(".js-plaque", { autoAlpha: 0, y: "-18vh" });
    gsap.set(".js-plaque-trains", { autoAlpha: 1 });
    gsap.set(".js-plaque-1870", { autoAlpha: 0 });

    // 1. Gráfica de barras
    gsap.set([".js-axis-y", ".js-axis-x", ".js-axis-arrow"], { drawSVG: "0%" });
    gsap.set(".js-bar-ghost", {
      scaleY: 0,
      autoAlpha: 1,
      transformOrigin: "bottom center",
    });
    gsap.set(".js-bar-real", {
      scaleY: 0,
      backgroundColor: "#22c55e",
      transformOrigin: "bottom center",
    });
    gsap.set(".js-bar-icon", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "center center",
    });

    // 2. Árbol Aparato estatal + Excedente
    gsap.set(".js-tree-stage", { autoAlpha: 0 });
    gsap.set(".js-tree-node", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "50% 50%",
    });
    gsap.set([".js-tree-edge", ".js-tree-head"], { drawSVG: "0%" });
    gsap.set(".js-excedente-mask-line", { drawSVG: "0%" });
    gsap.set(".js-excedente-label", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "center center",
    });
    gsap.set(".js-excedente-gradient", {
      scaleY: 0,
      transformOrigin: "50% 0%",
    });

    // 3. Escenario Mapa (reutilizado en Ferrocarriles, 1870 Perú/Europa, 1870 Moneda/Chile-Bolivia)
    gsap.set(".js-map-stage", { autoAlpha: 0 });
    gsap.set(".js-map-slide", { x: 0 });
    gsap.set(".js-map-world", {
      ...cameraTo(28.2, 62.4, 5.2),
      transformOrigin: "50% 50%",
    });

    // Ferrocarriles
    gsap.set([".js-train-icon", ".js-train-bubble"], {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "bottom center",
    });
    gsap.set(".js-train-route-mask", { drawSVG: "0%" });

    // 4. Balanza "Pago de deudas"
    gsap.set(".js-debt-stage", { autoAlpha: 0 });
    gsap.set(".js-money-stack", { xPercent: 0 });
    if (scaleBeam) {
      gsap.set(scaleBeam, { rotation: -12, transformOrigin: "50% 50%" });
    }
    if (panLeft && panRight) {
      if (pansInsideBeam) {
        gsap.set([panLeft, panRight], {
          rotation: 12,
          transformOrigin: "50% 0%",
        });
      } else {
        gsap.set(panLeft, { y: 20 });
        gsap.set(panRight, { y: -20 });
      }
    }

    // 5. Crisis 1870 sobre mapa (aura roja, ruta roja + X, bubbles)
    gsap.set(".js-peru-aura", { autoAlpha: 0, scale: 0.7 });
    gsap.set(
      [
        ".js-crisis-peru-b",
        ".js-crisis-eu-b",
        ".js-coin-bubble",
        ".js-regional-b",
      ],
      {
        scale: 0,
        autoAlpha: 0,
        transformOrigin: "bottom center",
      },
    );
    gsap.set(".js-crisis-route-mask", { drawSVG: "0%" });
    gsap.set(".js-crisis-x", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "50% 50%",
    });
    if (coinLeft) gsap.set(coinLeft, { xPercent: 0 });
    if (coinRight) gsap.set(coinRight, { xPercent: 0 });

    // 6. Palacio de Gobierno en crisis roja (1870)
    gsap.set(".js-palace-crisis-stage", { autoAlpha: 0 });
    gsap.set(".js-crisis-gobierno", { y: "115%" });
    gsap.set(".js-crisis-crowd", { y: "120%" });
    gsap.set(".js-palace-crisis-b", {
      scale: 0,
      autoAlpha: 0,
      transformOrigin: "bottom center",
    });

    // =========================================================
    // TIMELINE PRINCIPAL
    // =========================================================
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionEl.value,
        start: "top top",
        end: "+=1450%",
        pin: true,
        scrub: 0.6,
      },
    });

    // step-0: Lienzo blanco inicial (empalma con Scene03Rentismo)
    tl.addLabel("step-0")

      // =====================================================
      // step-1: "Mala asignación de presupuesto" + ejes + ghosts verdes + íconos
      // =====================================================
      .to(".js-title-budget-meta", {
        autoAlpha: 1,
        y: 0,
        duration: 0.45,
        ease: "power2.out",
      })
      .to(
        splitBudget?.words ?? [],
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
        },
        "<0.05",
      )
      .to(
        ".js-title-underline",
        {
          scaleX: 1,
          duration: 0.5,
          ease: "power2.out",
        },
        "<0.2",
      )
      .to(
        [".js-axis-y", ".js-axis-x"],
        {
          drawSVG: "100%",
          duration: 0.75,
          ease: "power2.out",
        },
        "<0.1",
      )
      .to(
        ".js-axis-arrow",
        {
          drawSVG: "100%",
          duration: 0.25,
          ease: "power2.out",
        },
        ">-0.05",
      )
      .to(
        ".js-bar-ghost",
        {
          scaleY: 1,
          duration: 0.65,
          stagger: 0.07,
          ease: "power2.out",
        },
        "<0.05",
      );

    budgetBars.forEach((bar, i) => {
      tl.to(
        `.js-bar-real-${bar.id}`,
        {
          scaleY: bar.ghost,
          duration: 0.65,
          ease: "power2.out",
        },
        i === 0 ? "<" : "<0.07",
      );
    });

    tl.to(
      ".js-bar-icon",
      {
        scale: 1,
        autoAlpha: 1,
        duration: 0.45,
        stagger: 0.06,
        ease: "back.out(1.6)",
      },
      "<0.1",
    ).addLabel("step-1");

    // =====================================================
    // step-2: Valores reales (3 primeros suben -> rojos | 2 últimos bajan -> amarillos)
    // =====================================================
    budgetBars.forEach((bar, i) => {
      tl.to(
        `.js-bar-real-${bar.id}`,
        {
          scaleY: bar.real,
          backgroundColor: bar.over ? "#ff4242" : "#e6dd3b",
          duration: 0.85,
          ease: "power3.inOut",
        },
        i === 0 ? ">" : "<0.08",
      );
    });
    tl.addLabel("step-2")

      // =====================================================
      // step-3: Sale gráfica -> título "Aparato estatal" -> árbol -> flechas
      //         -> línea roja dasheada + "Excedente" -> gradiente rojo Y
      // =====================================================
      .to([".js-bar-real", ".js-bar-ghost"], {
        scaleY: 0,
        duration: 0.55,
        ease: "power2.in",
      })
      .to(
        ".js-bar-icon",
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.45,
          ease: "back.in(1.2)",
        },
        "<",
      )
      .to(
        [".js-axis-arrow", ".js-axis-y", ".js-axis-x"],
        {
          drawSVG: "0%",
          duration: 0.55,
          ease: "power2.in",
        },
        "<",
      )
      .to(".js-title-budget-meta", {
        autoAlpha: 0,
        y: -16,
        duration: 0.3,
        ease: "power2.in",
      })
      .to(
        splitBudget?.words ?? [],
        {
          autoAlpha: 0,
          y: -36,
          duration: 0.4,
          stagger: 0.04,
          ease: "power2.in",
        },
        "<",
      )
      .to(
        ".js-title-state-meta",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          ease: "power2.out",
        },
        ">-0.05",
      )
      .to(
        splitState?.words ?? [],
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: "power3.out",
        },
        "<0.05",
      )
      .set(".js-chart-stage", { autoAlpha: 0 }, "<")
      .set(".js-tree-stage", { autoAlpha: 1 }, "<")
      .to(
        ".js-tree-node",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: "back.out(1.6)",
        },
        "<0.1",
      )
      .to(".js-tree-edge", {
        drawSVG: "100%",
        duration: 0.55,
        stagger: 0.05,
        ease: "power2.out",
      })
      .to(
        ".js-tree-head",
        {
          drawSVG: "100%",
          duration: 0.2,
          stagger: 0.05,
          ease: "power2.out",
        },
        "<0.35",
      )
      .to(".js-excedente-mask-line", {
        drawSVG: "100%",
        duration: 0.65,
        ease: "power2.inOut",
      })
      .to(
        ".js-excedente-label",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.5,
          ease: "back.out(1.5)",
        },
        "<",
      )
      .to(".js-excedente-gradient", {
        scaleY: 1,
        duration: 0.65,
        ease: "power2.out",
      })
      .addLabel("step-3")

      // =====================================================
      // step-4: Desaparece Aparato estatal al mismo tiempo -> Overlay blanco
      //         fade out mostrando Perú -> TitlePlaque "Ferrocarriles"
      //         -> 3 trenes (bottom center) -> bubbles ❌ -> DrawSVG líneas
      // =====================================================
      .to(".js-excedente-gradient", {
        scaleY: 0,
        duration: 0.5,
        ease: "power2.in",
      })
      .to(
        ".js-tree-node",
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.45,
          ease: "back.in(1.2)",
        },
        "<",
      )
      .to(
        [".js-tree-edge", ".js-tree-head"],
        {
          drawSVG: "0%",
          duration: 0.5,
          ease: "power2.in",
        },
        "<",
      )
      .to(
        ".js-excedente-label",
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.45,
          ease: "back.in(1.2)",
        },
        "<",
      )
      .to(
        ".js-excedente-mask-line",
        {
          drawSVG: "0%",
          duration: 0.5,
          ease: "power2.in",
        },
        "<",
      )
      // Prepara el overlay blanco para revelar el mapa del Perú en fade out
      .set(".js-white-overlay", { autoAlpha: 1 })
      .set([".js-tree-stage", ".js-header-stage"], { autoAlpha: 0 })
      .set(".js-title-state-meta", { autoAlpha: 0 })
      .set(splitState?.words ?? [], { autoAlpha: 0 })
      .set(".js-title-underline", { scaleX: 0 })
      .set(sectionEl.value, { backgroundColor: "#38e8ff" })
      .set(".js-map-stage", { autoAlpha: 1 })
      .to(".js-white-overlay", {
        autoAlpha: 0,
        duration: 0.65,
        ease: "power2.inOut",
      })
      .to(
        ".js-plaque",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
        },
        "<0.15",
      )
      .to(".js-train-icon", {
        scale: 1,
        autoAlpha: 1,
        duration: 0.5,
        stagger: 0.12,
        ease: "back.out(1.5)",
      })
      .to(".js-train-bubble", {
        scale: 1,
        autoAlpha: 1,
        duration: 0.45,
        stagger: 0.12,
        ease: "back.out(1.5)",
      })
      .to(".js-train-route-mask", {
        drawSVG: "100%",
        duration: 0.7,
        ease: "power2.inOut",
      })
      .addLabel("step-4")

      // =====================================================
      // step-5: Salen Ferrocarriles (bubbles, trenes, líneas inverso, placa sube,
      //         mundo a la derecha, fondo blanco) -> "Pago de deudas" + balanza
      //         inclinada izquierda (Estado) con sacos apilados
      // =====================================================
      .to(".js-train-route-mask", {
        drawSVG: "0%",
        duration: 0.45,
        ease: "power2.in",
      })
      .to(
        [".js-train-bubble", ".js-train-icon"],
        {
          scale: 0,
          autoAlpha: 0,
          duration: 0.4,
          stagger: 0.04,
          ease: "back.in(1.2)",
        },
        "<0.05",
      )
      .to(
        ".js-plaque",
        {
          y: "-20vh",
          autoAlpha: 0,
          duration: 0.45,
          ease: "power3.in",
        },
        "<0.1",
      )
      .to(
        ".js-map-slide",
        {
          x: "115vw",
          duration: 0.8,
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
        "<0.2",
      )
      .set(".js-map-stage", { autoAlpha: 0 })
      .set(".js-header-stage", { autoAlpha: 1 })
      .to(".js-title-debt-meta", {
        autoAlpha: 1,
        y: 0,
        duration: 0.4,
        ease: "power2.out",
      })
      .to(
        splitDebt?.words ?? [],
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: "power3.out",
        },
        "<0.05",
      )
      .to(
        ".js-title-underline",
        {
          scaleX: 1,
          duration: 0.45,
          ease: "power2.out",
        },
        "<0.15",
      )
      .to(
        ".js-debt-stage",
        {
          autoAlpha: 1,
          duration: 0.65,
          ease: "power2.out",
        },
        "<0.1",
      )
      .addLabel("step-5")

      // =====================================================
      // step-6: El dinero se traslada en X hacia "Deuda" mientras la balanza
      //         se inclina a la derecha
      // =====================================================
      .to(".js-money-stack", {
        xPercent: 172,
        yPercent: 43,
        duration: 1.0,
        ease: "power2.inOut",
      });

    if (scaleBeam) {
      tl.to(
        scaleBeam,
        {
          rotation: 12,
          duration: 1.0,
          ease: "power2.inOut",
        },
        "<",
      );
    }
    if (panLeft && panRight) {
      if (pansInsideBeam) {
        tl.to(
          [panLeft, panRight],
          {
            rotation: -12,
            duration: 1.0,
            ease: "power2.inOut",
          },
          "<",
        );
      } else {
        tl.to(panLeft, { y: -20, duration: 1.0, ease: "power2.inOut" }, "<").to(
          panRight,
          { y: 20, duration: 1.0, ease: "power2.inOut" },
          "<",
        );
      }
    }

    tl.addLabel("step-6")

      // =====================================================
      // step-7: Fade out Pago de deudas -> Overlay blanco -> aparece Perú
      //         con aura radial roja + TitlePlaque "1870" + bubbles crisis
      // =====================================================
      .to([".js-debt-stage", ".js-header-stage"], {
        autoAlpha: 0,
        duration: 0.45,
        ease: "power2.in",
      })
      .to(
        ".js-white-overlay",
        {
          autoAlpha: 1,
          duration: 0.35,
          ease: "power1.inOut",
        },
        "<0.15",
      )
      // Resetea posición del mapa a Perú y cambia el texto de la placa a "1870"
      .set(".js-map-slide", { x: 0 })
      .set(".js-map-world", { ...cameraTo(28.2, 62.4, 5.2) })
      .set(sectionEl.value, { backgroundColor: "#38e8ff" })
      .set(".js-map-stage", { autoAlpha: 1 })
      .set(".js-plaque-trains", { autoAlpha: 0 })
      .set(".js-plaque-1870", { autoAlpha: 1 })
      .to(".js-white-overlay", {
        autoAlpha: 0,
        duration: 0.6,
        ease: "power2.inOut",
      })
      .to(
        ".js-plaque",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
        },
        "<0.15",
      )
      .to(
        ".js-peru-aura",
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.7,
          ease: "power2.out",
        },
        "<0.1",
      )
      .to(
        ".js-crisis-peru-b",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.5,
          stagger: 0.14,
          ease: "back.out(1.5)",
        },
        "<0.2",
      )
      .addLabel("step-7")

      // =====================================================
      // step-8: Zoom out Perú + Europa -> DrawSVG ruta roja + X central (0->1)
      //         + bubble Europa 😎
      // =====================================================
      .to(".js-peru-aura", {
        autoAlpha: 0.35,
        duration: 0.6,
        ease: "power2.out",
      })
      .to(
        ".js-map-world",
        {
          ...cameraTo(40.5, 43.2, 1.95),
          duration: 1.2,
          ease: "power3.inOut",
        },
        "<",
      )
      .to(".js-crisis-route-mask", {
        drawSVG: "100%",
        duration: 0.85,
        ease: "power2.inOut",
      })
      .to(
        ".js-crisis-x",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.45,
          ease: "back.out(1.7)",
        },
        ">-0.25",
      )
      .to(
        ".js-crisis-eu-b",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.5,
          ease: "back.out(1.5)",
        },
        "<0.15",
      )
      .addLabel("step-8")

      // =====================================================
      // step-9: Mapa sale a la izquierda, fondo rojo -> Palacio de Gobierno sube,
      //         multitud temblando horizontalmente + bubbles (❌ 🏭, ❌ 💰)
      // =====================================================
      .to(".js-map-slide", {
        x: "-115vw",
        duration: 0.9,
        ease: "power3.inOut",
      })
      .to(
        sectionEl.value,
        {
          backgroundColor: "#b91c1c",
          duration: 0.75,
          ease: "power2.inOut",
        },
        "<0.1",
      )
      .set(".js-map-stage", { autoAlpha: 0 })
      .set(".js-palace-crisis-stage", { autoAlpha: 1 })
      .to(
        ".js-crisis-gobierno",
        {
          y: "0%",
          duration: 0.8,
          ease: "power3.out",
        },
        "<0.2",
      )
      .to(
        ".js-crisis-crowd",
        {
          y: "0%",
          duration: 0.7,
          ease: "power3.out",
        },
        "<0.15",
      )
      .to(
        ".js-palace-crisis-b",
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.5,
          stagger: 0.14,
          ease: "back.out(1.5)",
        },
        ">-0.15",
      )
      .addLabel("step-9")

      // =====================================================
      // step-10: Palacio y multitud bajan, bubbles 1->0 (TitlePlaque queda) ->
      //          fondo celeste -> entra Perú desde derecha -> bubble moneda-rota
      //          -> tras delay se separan #coin-left y #coin-right en X
      // =====================================================
      .to(".js-palace-crisis-b", {
        scale: 0,
        autoAlpha: 0,
        duration: 0.35,
        ease: "back.in(1.2)",
      })
      .to(
        [".js-crisis-crowd", ".js-crisis-gobierno"],
        {
          y: "120%",
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.in",
        },
        "<0.05",
      )
      .to(
        sectionEl.value,
        {
          backgroundColor: "#38e8ff",
          duration: 0.65,
          ease: "power2.inOut",
        },
        "<0.2",
      )
      .set(".js-palace-crisis-stage", { autoAlpha: 0 })
      // Limpia elementos previos del mapa y coloca Perú listo por la derecha
      .set(
        [
          ".js-peru-aura",
          ".js-crisis-peru-b",
          ".js-crisis-eu-b",
          ".js-crisis-x",
        ],
        { autoAlpha: 0, scale: 0 },
      )
      .set(".js-crisis-route-mask", { drawSVG: "0%" })
      .set(".js-map-world", { ...cameraTo(28.2, 62.4, 5.2) })
      .set(".js-map-slide", { x: "115vw" })
      .set(".js-map-stage", { autoAlpha: 1 })
      .to(".js-map-slide", {
        x: 0,
        duration: 0.9,
        ease: "power3.out",
      })
      .to(".js-coin-bubble", {
        scale: 1,
        autoAlpha: 1,
        duration: 0.5,
        ease: "back.out(1.5)",
      });

    // Separación de la moneda rota en el eje X tras un delay
    if (coinLeft && coinRight) {
      tl.to(
        coinLeft,
        {
          xPercent: -16,
          duration: 0.55,
          ease: "power2.out",
        },
        "+=0.35",
      ).to(
        coinRight,
        {
          xPercent: 16,
          duration: 0.55,
          ease: "power2.out",
        },
        "<",
      );
    }

    tl.addLabel("step-10")

      // =====================================================
      // step-11: Zoom out de Perú a Chile incluyendo Bolivia ->
      //          bubble Perú llorando (😭) y bubbles enojados (😡) en Bolivia y Chile
      // =====================================================
      .to(".js-map-world", {
        ...cameraTo(31.2, 71.0, 2.75),
        duration: 1.15,
        ease: "power3.inOut",
      })
      .to(".js-regional-b", {
        scale: 1,
        autoAlpha: 1,
        duration: 0.5,
        stagger: 0.14,
        ease: "back.out(1.5)",
      })
      .addLabel("step-11")

      // =====================================================
      // step-12: Fade in de overlay blanco para dar inicio a Scene05Cierre
      // =====================================================
      .to(".js-white-overlay", {
        autoAlpha: 1,
        duration: 0.75,
        ease: "power2.inOut",
      })
      .addLabel("step-12");

    if (tl.scrollTrigger) {
      // Omitimos "step-0" para entrar directo tras el cierre blanco de Scene03Rentismo.
      // Si pruebas Scene04Presupuesto sola, agrega "step-0" al inicio.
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
        "step-11",
        "step-12",
      ]);
    }
  }, sectionEl.value);
});

onUnmounted(() => {
  splitBudget?.revert();
  splitState?.revert();
  splitDebt?.revert();
  ctx?.revert();
});
</script>

<template>
  <section
    ref="sectionRef"
    class="relative h-screen w-full overflow-hidden bg-white select-none flex flex-col items-center font-serif"
  >
    <!-- =========================================================
         ENCABEZADOS ESTILO JORGE BASADRE (PRESUPUESTO, ESTADO, DEUDAS)
         ========================================================= -->
    <header class="js-header-stage relative z-30 pt-[4.5vh] text-center px-6">
      <div class="grid place-items-center">
        <!-- Título 1: Mala asignación de presupuesto -->
        <div class="col-start-1 row-start-1">
          <span
            class="js-title-budget-meta font-sans font-semibold tracking-[0.25em] text-zinc-400 text-xs sm:text-sm uppercase block mb-2"
          >
            Prioridades del gasto público
          </span>
          <h2
            ref="budgetTitleRef"
            class="font-serif font-black text-4xl sm:text-5xl md:text-6xl text-[#1e293b] leading-tight"
          >
            Mala asignación de presupuesto
          </h2>
        </div>

        <!-- Título 2: Aparato estatal -->
        <div class="col-start-1 row-start-1">
          <span
            class="js-title-state-meta font-sans font-semibold tracking-[0.25em] text-zinc-400 text-xs sm:text-sm uppercase block mb-2"
          >
            Expansión burocrática
          </span>
          <h2
            ref="stateTitleRef"
            class="font-serif font-black text-4xl sm:text-5xl md:text-6xl text-[#1e293b] leading-tight"
          >
            Aparato estatal
          </h2>
        </div>

        <!-- Título 3: Pago de deudas -->
        <div class="col-start-1 row-start-1">
          <span
            class="js-title-debt-meta font-sans font-semibold tracking-[0.25em] text-zinc-400 text-xs sm:text-sm uppercase block mb-2"
          >
            Fuga de los excedentes
          </span>
          <h2
            ref="debtTitleRef"
            class="font-serif font-black text-4xl sm:text-5xl md:text-6xl text-[#1e293b] leading-tight"
          >
            Pago de deudas
          </h2>
        </div>
      </div>

      <div
        class="js-title-underline w-24 h-1 bg-amber-500 mx-auto mt-4 rounded-full opacity-80"
      />
    </header>

    <!-- =========================================================
         PLACA DE TÍTULO (FERROCARRILES / 1870)
         ========================================================= -->
    <div
      class="js-plaque absolute top-[3.5vh] inset-x-0 z-40 flex justify-center pointer-events-none"
    >
      <TitlePlaque>
        <div
          class="grid place-items-center text-3xl sm:text-4xl md:text-5xl leading-tight whitespace-nowrap"
        >
          <span class="js-plaque-trains col-start-1 row-start-1">
            Ferrocarriles
          </span>
          <span class="js-plaque-1870 col-start-1 row-start-1">1870</span>
        </div>
      </TitlePlaque>
    </div>

    <!-- =========================================================
         ESCENARIO A & B: GRÁFICA DE BARRAS Y ÁRBOL APARATO ESTATAL
         ========================================================= -->
    <div class="relative flex-1 w-full max-w-[1160px] px-[5vw] pb-[4vh]">
      <!-- 1. GRÁFICA DE BARRAS -->
      <div
        class="js-chart-stage absolute inset-x-[5vw] top-[3vh] bottom-[4vh] flex flex-col"
      >
        <div class="relative flex-1 w-full">
          <svg
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            class="absolute inset-0 z-20 w-full h-full overflow-visible pointer-events-none"
            fill="none"
            stroke="#111827"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path class="js-axis-y" d="M 48 475 L 48 22" stroke-width="11" />
            <path
              class="js-axis-arrow"
              d="M 32 42 L 48 16 L 64 42"
              stroke-width="10"
            />
            <path class="js-axis-x" d="M 48 475 L 972 475" stroke-width="11" />
            <path
              class="js-axis-arrow"
              d="M 952 459 L 978 475 L 952 491"
              stroke-width="10"
            />
          </svg>

          <div
            class="absolute left-[7%] right-[4%] top-[8%] bottom-[7.5%] z-10 grid grid-cols-5 gap-6 sm:gap-10 md:gap-14 items-end"
          >
            <div
              v-for="bar in budgetBars"
              :key="bar.id"
              class="relative h-full w-full flex justify-center items-end"
            >
              <div
                class="js-bar-ghost absolute bottom-0 w-[68%] max-w-[96px] rounded-xl border-[3px] border-dashed border-emerald-500/80 bg-emerald-400/20"
                :style="{ height: `${bar.ghost * 100}%` }"
              />
              <div
                class="js-bar-real absolute bottom-0 w-[68%] max-w-[96px] h-full rounded-xl shadow-sm"
                :class="`js-bar-real-${bar.id}`"
              />
            </div>
          </div>
        </div>

        <div
          class="pl-[7%] pr-[4%] pt-4 h-[13vh] min-h-[76px] grid grid-cols-5 gap-6 sm:gap-10 md:gap-14 items-center"
        >
          <div
            v-for="bar in budgetBars"
            :key="`icon-${bar.id}`"
            class="flex justify-center items-center h-full"
          >
            <img
              :src="bar.icon"
              :alt="bar.label"
              class="js-bar-icon h-[9.5vh] max-h-[82px] w-auto object-contain drop-shadow-sm"
            />
          </div>
        </div>
      </div>

      <!-- 2. ÁRBOL DE "APARATO ESTATAL" + EXCEDENTE -->
      <div
        class="js-tree-stage absolute inset-x-[4vw] top-[1vh] bottom-[3vh] flex items-center justify-center pointer-events-none"
      >
        <svg
          viewBox="0 0 1000 540"
          class="w-full h-full max-w-[980px] overflow-visible"
        >
          <defs>
            <linearGradient
              id="excedenteGrad"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stop-color="#ef4444" stop-opacity="0.5" />
              <stop offset="100%" stop-color="#ef4444" stop-opacity="0" />
            </linearGradient>

            <mask id="excedente-dash-mask">
              <line
                class="js-excedente-mask-line"
                x1="120"
                y1="258"
                x2="880"
                y2="258"
                stroke="#ffffff"
                stroke-width="10"
              />
            </mask>
          </defs>

          <rect
            class="js-excedente-gradient"
            x="120"
            y="258"
            width="760"
            height="270"
            fill="url(#excedenteGrad)"
          />

          <line
            x1="120"
            y1="258"
            x2="880"
            y2="258"
            stroke="#ef4444"
            stroke-width="4"
            stroke-dasharray="14 10"
            stroke-linecap="round"
            mask="url(#excedente-dash-mask)"
          />

          <text
            class="js-excedente-label font-sans font-semibold fill-red-600"
            x="124"
            y="236"
            font-size="40"
          >
            Excedente
          </text>

          <g
            fill="none"
            stroke="#18181b"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <template v-for="edge in treeEdges" :key="edge.id">
              <path class="js-tree-edge" :d="edge.lineD" />
              <path class="js-tree-head" :d="edge.headD" />
            </template>
          </g>

          <g fill="none" stroke="#18181b" stroke-width="4">
            <circle
              v-for="node in treeNodes"
              :key="node.id"
              class="js-tree-node"
              :cx="node.x"
              :cy="node.y"
              :r="NODE_R"
            />
          </g>
        </svg>
      </div>

      <!-- 3. BALANZA: PAGO DE DEUDAS (ESTADO vs DEUDA) -->
      <div
        class="js-debt-stage absolute inset-x-[4vw] top-[1vh] bottom-[3vh] flex flex-col items-center justify-center pointer-events-none"
      >
        <div class="relative w-[78vw] max-w-[780px] flex flex-col items-center">
          <!-- Sacos de dinero apilados (pirámide 1-2-3): inician sobre Estado (izq) y se trasladan en X a Deuda (der) -->
          <div
            class="js-money-stack absolute left-[11.5%] top-[14%] z-20 w-[28%] flex flex-col items-center -space-y-2 will-change-transform"
          >
            <div class="flex justify-center">
              <img
                :src="sacoDineroSvg"
                alt=""
                class="w-[34%] h-auto drop-shadow-md"
              />
            </div>
            <div class="flex justify-center gap-1">
              <img
                :src="sacoDineroSvg"
                alt=""
                class="w-[34%] h-auto drop-shadow-md"
              />
              <img
                :src="sacoDineroSvg"
                alt=""
                class="w-[34%] h-auto drop-shadow-md"
              />
            </div>
            <div class="flex justify-center gap-1">
              <img
                :src="sacoDineroSvg"
                alt=""
                class="w-[34%] h-auto drop-shadow-md"
              />
              <img
                :src="sacoDineroSvg"
                alt=""
                class="w-[34%] h-auto drop-shadow-md"
              />
              <img
                :src="sacoDineroSvg"
                alt=""
                class="w-[34%] h-auto drop-shadow-md"
              />
            </div>
          </div>

          <!-- Balanza SVG inline (#scale-beam, #pan-left, #pan-right) -->
          <div
            ref="scaleHostRef"
            class="svg-host relative z-10 w-full max-h-[52vh] flex justify-center"
            v-html="balanzaSvgRaw"
          />

          <!-- Dos recuadros inferiores: Estado y Deuda -->
          <div class="mt-4 w-full flex items-center justify-between px-[7%]">
            <div
              class="min-w-[160px] sm:min-w-[210px] rounded-xl border-[3px] border-zinc-900 bg-white px-6 py-3 text-center font-sans text-2xl sm:text-3xl font-semibold text-zinc-900 shadow-sm"
            >
              Estado
            </div>
            <div
              class="min-w-[160px] sm:min-w-[210px] rounded-xl border-[3px] border-zinc-900 bg-white px-6 py-3 text-center font-sans text-2xl sm:text-3xl font-semibold text-zinc-900 shadow-sm"
            >
              Deuda
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================
         ESCENARIO C: MAPA (FERROCARRILES, 1870 CRISIS, MONEDA ROTA, CHILE-BOLIVIA)
         ========================================================= -->
    <div
      class="js-map-stage absolute inset-0 z-20 flex items-center justify-center overflow-hidden pointer-events-none"
    >
      <div
        class="js-map-slide relative w-full h-full flex items-center justify-center will-change-transform"
      >
        <div
          class="js-map-world relative w-[96vw] max-w-[1680px] will-change-transform"
        >
          <img :src="mundoSvg" alt="Mapa mundi" class="w-full h-auto block" />

          <!-- Aura radial roja alrededor del Perú (crisis 1870) -->
          <div
            class="js-peru-aura absolute left-[28.1%] top-[62.2%] z-10 w-[13%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
            style="
              background: radial-gradient(
                circle,
                rgba(220, 38, 38, 0.55) 0%,
                rgba(220, 38, 38, 0.25) 45%,
                rgba(220, 38, 38, 0) 75%
              );
            "
          />

          <!-- Overlay SVG de rutas (Ferrocarriles + Ruta roja rota Perú-Europa) -->
          <svg
            viewBox="0 0 1000 425"
            preserveAspectRatio="none"
            class="absolute inset-0 z-20 w-full h-full overflow-visible"
          >
            <defs>
              <!-- Máscara DrawSVG para líneas entre ferrocarriles -->
              <mask id="train-route-mask">
                <path
                  class="js-train-route-mask"
                  d="M 276 254 L 273 268 L 290 279"
                  fill="none"
                  stroke="#ffffff"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </mask>

              <!-- Máscara DrawSVG para ruta roja rota Perú -> Europa -->
              <mask id="crisis-route-mask">
                <line
                  class="js-crisis-route-mask"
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

            <!-- Líneas discontinuas negras conectando los 3 ferrocarriles -->
            <path
              d="M 276 254 L 273 268 L 290 279"
              fill="none"
              stroke="#09090b"
              stroke-width="1.8"
              stroke-dasharray="3 2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              mask="url(#train-route-mask)"
            />

            <!-- Línea roja discontinua Perú -> Europa (1870) -->
            <line
              x1="282"
              y1="268"
              x2="508"
              y2="104"
              stroke="#ef1414"
              stroke-width="3.6"
              stroke-dasharray="9 7"
              stroke-linecap="round"
              mask="url(#crisis-route-mask)"
            />

            <!-- X roja central sobre la ruta rota (escala 0 -> 1) -->
            <g class="js-crisis-x" transform="translate(395, 186)">
              <line
                x1="-15"
                y1="-15"
                x2="15"
                y2="15"
                stroke="#ef1414"
                stroke-width="6.5"
                stroke-linecap="round"
              />
              <line
                x1="15"
                y1="-15"
                x2="-15"
                y2="15"
                stroke="#ef1414"
                stroke-width="6.5"
                stroke-linecap="round"
              />
            </g>
          </svg>

          <!-- === FERROCARRILES (3 trenes + 3 bubbles ❌) === -->
          <template v-for="train in peruTrains" :key="train.id">
            <img
              :src="trenSvg"
              alt="Ferrocarril"
              class="js-train-icon absolute z-20 w-[1.8%] h-auto -translate-x-1/2 -translate-y-full drop-shadow-sm"
              :style="{ left: `${train.left}%`, top: `${train.top}%` }"
            />
            <div
              class="js-train-bubble bubble-box absolute z-30 w-[3.8%] aspect-[1.2/1] flex items-center justify-center"
              :style="{
                left: `${train.bubbleLeft}%`,
                top: `${train.bubbleTop}%`,
              }"
            >
              <img
                :src="bubbleChatPng"
                alt=""
                class="absolute inset-0 w-full h-full object-contain"
                :class="{ '-scale-x-100': train.flipped }"
              />
              <span
                class="relative z-10 -translate-y-[12%] text-[28cqw] leading-none font-sans"
              >
                ❌
              </span>
            </div>
          </template>

          <!-- === BUBBLES 1870: CRISIS EN PERÚ (🐦 ⬇️, 😨 ❗) === -->
          <div
            class="js-crisis-peru-b bubble-box absolute z-30 left-[23.5%] top-[57.6%] w-[4.8%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain -scale-x-100"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[22cqw] leading-none font-sans"
            >
              🐦 ⬇️
            </span>
          </div>

          <div
            class="js-crisis-peru-b bubble-box absolute z-30 left-[27.6%] top-[60.8%] w-[4.8%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[22cqw] leading-none font-sans"
            >
              😨 ❗
            </span>
          </div>

          <!-- === BUBBLE 1870: EUROPA (😎) === -->
          <div
            class="js-crisis-eu-b bubble-box absolute z-30 left-[48.8%] top-[12.2%] w-[7.2%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[28cqw] leading-none font-sans"
            >
              😎
            </span>
          </div>

          <!-- === BUBBLE 1870: MONEDA ROTA EN PERÚ (#coin-left y #coin-right) === -->
          <div
            class="js-coin-bubble bubble-box absolute z-30 left-[23.5%] top-[57.2%] w-[5.8%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain -scale-x-100"
            />
            <div
              ref="coinHostRef"
              class="svg-host relative z-10 -translate-y-[12%] w-[48%] aspect-square flex items-center justify-center overflow-visible"
              v-html="monedaRotaSvgRaw"
            />
          </div>

          <!-- === BUBBLES 1870: ZOOM OUT REGIONAL (PERÚ 😭, BOLIVIA 😡, CHILE 😡) === -->
          <!-- Perú llorando -->
          <div
            class="js-regional-b bubble-box absolute z-30 left-[27.4%] top-[59.2%] w-[5.8%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[28cqw] leading-none font-sans"
            >
              😭
            </span>
          </div>

          <!-- Bolivia enojada -->
          <div
            class="js-regional-b bubble-box absolute z-30 left-[26.6%] top-[65.2%] w-[5.8%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain -scale-x-100"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[28cqw] leading-none font-sans"
            >
              😡
            </span>
          </div>

          <!-- Chile enojado -->
          <div
            class="js-regional-b bubble-box absolute z-30 left-[28.4%] top-[73.2%] w-[5.8%] aspect-[1.2/1] flex items-center justify-center"
          >
            <img
              :src="bubbleChatPng"
              alt=""
              class="absolute inset-0 w-full h-full object-contain"
            />
            <span
              class="relative z-10 -translate-y-[12%] text-[28cqw] leading-none font-sans"
            >
              😡
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================
         ESCENARIO D: PALACIO DE GOBIERNO EN CRISIS ROJA (1870)
         ========================================================= -->
    <div
      class="js-palace-crisis-stage absolute inset-0 z-25 pointer-events-none"
    >
      <!-- Palacio de Gobierno (desde common) -->
      <div
        class="js-crisis-gobierno absolute inset-x-0 bottom-0 z-10 flex justify-center items-end will-change-transform"
      >
        <img
          :src="gobiernoCommonSvg"
          alt="Palacio de Gobierno del Perú"
          class="w-[104vw] max-w-none h-[84vh] object-cover object-bottom"
        />
      </div>

      <!-- Bubbles sobre el Palacio (❌ 🏭 y ❌ 💰) -->
      <div class="absolute inset-0 z-20">
        <div
          class="js-palace-crisis-b bubble-box absolute left-[16vw] bottom-[36vh] w-[27vw] max-w-[360px] min-w-[210px] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain -scale-x-100 drop-shadow-md"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[22cqw] leading-none tracking-wide font-sans"
          >
            ❌ 🏭
          </span>
        </div>

        <div
          class="js-palace-crisis-b bubble-box absolute right-[12vw] bottom-[34vh] w-[27vw] max-w-[360px] min-w-[210px] aspect-[1.2/1] flex items-center justify-center"
        >
          <img
            :src="bubbleChatPng"
            alt=""
            class="absolute inset-0 w-full h-full object-contain drop-shadow-md"
          />
          <span
            class="relative z-10 -translate-y-[12%] text-[22cqw] leading-none tracking-wide font-sans"
          >
            ❌ 💰
          </span>
        </div>
      </div>

      <!-- Multitud de círculos negros temblando horizontalmente (independiente del scroll) -->
      <div
        class="js-crisis-crowd absolute inset-x-0 bottom-0 z-30 h-[28vh] will-change-transform"
      >
        <div
          v-for="person in tremblingCrowd"
          :key="person.id"
          class="crowd-tremble absolute rounded-full bg-zinc-950"
          :style="{
            left: `${person.left}vw`,
            width: `${person.size}vw`,
            height: `${person.size}vw`,
            bottom: `${person.bottom}vh`,
            animationDuration: `${person.duration}s`,
            animationDelay: `${person.delay}s`,
            '--shake': `${person.shake}px`,
          }"
        />
      </div>
    </div>

    <!-- Overlay blanco reutilizado para transiciones limpias y salida final hacia Scene05 -->
    <div
      class="js-white-overlay absolute inset-0 z-50 bg-white pointer-events-none"
    />
  </section>
</template>

<style scoped>
.bubble-box {
  container-type: inline-size;
}

.svg-host :deep(svg) {
  width: 100%;
  height: auto;
  max-height: 100%;
  display: block;
  overflow: visible;
}

/* Temblor horizontal repetitivo de la multitud (independiente del scroll) */
@keyframes crowd-shake-x {
  0%,
  100% {
    transform: translateX(calc(var(--shake, 6px) * -1));
  }
  50% {
    transform: translateX(var(--shake, 6px));
  }
}

.crowd-tremble {
  animation-name: crowd-shake-x;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  will-change: transform;
}
</style>
