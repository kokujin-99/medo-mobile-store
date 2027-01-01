<script setup lang="ts">
const props = defineProps<{ open: boolean; title: string; busy?: boolean; submitLabel?: string }>();
const emit = defineEmits<{ close: []; submit: [] }>();
const { t } = useAdminI18n();
const el = ref<HTMLDialogElement>();
watch(() => props.open, (v) => nextTick(() => { if (v && !el.value?.open) el.value?.showModal(); if (!v && el.value?.open) el.value.close(); }));
</script>
<template>
  <dialog ref="el" class="modal" @close="emit('close')" @click.self="emit('close')">
    <form v-if="open" novalidate @submit.prevent="emit('submit')">
      <div class="row" style="justify-content: space-between"><h2>{{ title }}</h2><button type="button" class="ib" :aria-label="t('c.close')" @click="emit('close')"><AppIcon name="x" /></button></div>
      <slot />
      <div class="row" style="justify-content: flex-end; margin-top: 22px">
        <button type="button" class="btn btn-o" @click="emit('close')">{{ t("c.cancel") }}</button>
        <button type="submit" class="btn btn-dark" :disabled="busy">{{ busy ? t("c.saving") : submitLabel || t("c.save") }}</button>
      </div>
    </form>
  </dialog>
</template>
