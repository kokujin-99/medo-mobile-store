<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const wizard = useWizard();
const { saved } = useFavorites();
const items = computed(() => [
  { to: localePath("/"), icon: "home", label: t("nav.home"), exact: true },
  { to: localePath("/products"), icon: "grid", label: t("nav.products") },
  null,
  { to: localePath("/repair"), icon: "wrench", label: t("nav.repair") },
  { to: localePath("/saved"), icon: "heart", label: t("nav.favorites") },
]);
const on = (to: string, exact?: boolean) => (exact ? route.path === to : route.path.startsWith(to) || (to.endsWith("/products") && route.path.includes("/category/")));
</script>

<template>
  <nav class="tabbar" :aria-label="t('nav.menu')">
    <template v-for="(it, i) in items" :key="i">
      <button v-if="!it" type="button" class="tb-wa" @click="wizard.general()">
        <span class="dot"><AppIcon name="wa" /></span><em>{{ t("common.whatsapp") }}</em>
      </button>
      <NuxtLink v-else :to="it.to" :class="{ on: on(it.to, it.exact) }" :aria-current="on(it.to, it.exact) ? 'page' : undefined">
        <AppIcon :name="it.icon" />
        <span>{{ it.label }}</span>
        <ClientOnly><span v-if="it.icon === 'heart' && saved.length" class="badge">{{ saved.length }}</span></ClientOnly>
      </NuxtLink>
    </template>
  </nav>
</template>
