<script setup lang="ts">
const route = useRoute();
const { pref } = useTheme();
const isAdmin = computed(() => route.path.startsWith("/admin"));
const head = useLocaleHead({ seo: true });
const { t } = useI18n();
const config = useRuntimeConfig();
const adminI18n = useAdminI18n();

useHead(() => ({
  htmlAttrs: {
    lang: isAdmin.value ? adminI18n.lang.value : head.value.htmlAttrs?.lang,
    dir: isAdmin.value ? adminI18n.dir.value : head.value.htmlAttrs?.dir,
    "data-theme": pref.value === "system" ? undefined : pref.value,
  },
  link: isAdmin.value ? [] : [...(head.value.link || [])],
  meta: isAdmin.value ? [{ name: "robots", content: "noindex, nofollow" }] : [...(head.value.meta || [])],
  titleTemplate: (title?: string) => (isAdmin.value ? `${title || "Admin"} · MeDo` : title ? (title.includes("MeDo") ? title : `${title} | MeDo Mobile Store`) : "MeDo Mobile Store"),
}));

useSeoMeta({
  ogSiteName: "MeDo Mobile Store",
  ogType: "website",
  twitterCard: "summary_large_image",
  ogImage: () => `${config.public.siteUrl}/og.jpg`,
  description: () => t("seo.homeDesc"),
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
