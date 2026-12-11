<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { useScrollDeck } from "./composables/useScrollDeck";
import Scene01Hook from "./scenes/Scene01Hook.vue";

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
  </main>
</template>
