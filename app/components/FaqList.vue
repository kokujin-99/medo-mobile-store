<script setup lang="ts">
defineProps<{ items: { q: string; a: string }[] }>();
</script>
<template>
  <div class="faq">
    <details v-for="(f, i) in items" :key="i" v-reveal="i">
      <summary>{{ f.q }}<span class="pm" aria-hidden="true" /></summary>
      <div class="ans"><div><p>{{ f.a }}</p></div></div>
    </details>
  </div>
</template>
