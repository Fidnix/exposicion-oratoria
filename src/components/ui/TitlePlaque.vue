<!-- src/components/ui/TitlePlaque.vue -->
<template>
  <div
    class="inline-block rounded-[16px] border-[3px] border-[#1a0d05] p-[7px] md:p-[9px] shadow-[0_8px_18px_rgba(0,0,0,0.38)] select-none"
    style="
      background: linear-gradient(
        180deg,
        #e59a68 0%,
        #b7663a 28%,
        #9c522c 72%,
        #6b3519 100%
      );
    "
  >
    <div
      class="rounded-[8px] border-[2.5px] border-[#4a2511] px-8 py-2 md:px-14 md:py-2.5 font-serif font-bold tracking-wide text-[#2b180a] shadow-[inset_0_2px_5px_rgba(0,0,0,0.2)]"
      style="background: linear-gradient(180deg, #e7da9f 0%, #dcd090 100%)"
    >
      <slot />
    </div>
  </div>
</template>
