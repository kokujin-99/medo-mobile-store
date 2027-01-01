<script setup lang="ts">
const { list } = useToast();
</script>
<template>
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="x in list" :key="x.id" class="toast" :class="{ err: x.err }">{{ x.text }}</div>
    </TransitionGroup>
  </div>
</template>
