<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { useScrollDeck } from "./composables/useScrollDeck";
import Scene01Hook from "./scenes/Scene01Hook.vue";
import Scene02Contexto from "./scenes/Scene02Contexto.vue";
import Scene03Rentismo from "./scenes/Scene03Rentismo.vue";
import Scene05Cierre from "./scenes/Scene05Cierre.vue";

const { rebuildCheckpoints, handleKeydown } = useScrollDeck();

onMounted(() => {
  rebuildCheckpoints();
  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("resize", rebuildCheckpoints);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("resize", rebuildCheckpoints);
});
</script>

<template>
  <main class="w-full">
    <Scene01Hook :order="1" />
    <Scene02Contexto :order="2" />
    <Scene03Rentismo :order="3" />
    <Scene05Cierre :order="5" />
  </main>
</template>
