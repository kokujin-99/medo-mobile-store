<script setup lang="ts">
const props = defineProps<{ id: string; label: string; required?: boolean; error?: string; type?: string; textarea?: boolean; options?: string[]; autocomplete?: string }>();
const model = defineModel<string>({ default: "" });
const fid = computed(() => `w-${props.id}`);
const describedBy = computed(() => (props.error ? `e-${fid.value}` : undefined));
</script>

<template>
  <div>
    <label :for="fid">{{ label }}{{ required ? " *" : "" }}</label>
    <select v-if="options" :id="fid" v-model="model" :aria-invalid="!!error" :aria-describedby="describedBy" :required="required">
      <option value="">—</option>
      <option v-for="o in options" :key="o" :value="o">{{ o }}</option>
    </select>
    <textarea v-else-if="textarea" :id="fid" v-model="model" rows="3" maxlength="300" />
    <input v-else :id="fid" v-model="model" :type="type || 'text'" maxlength="120" :autocomplete="autocomplete || 'off'" :inputmode="type === 'tel' ? 'tel' : undefined" :aria-invalid="!!error" :aria-describedby="describedBy" :required="required" />
    <small :id="`e-${fid}`" class="er">{{ error }}</small>
  </div>
</template>
