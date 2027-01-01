<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
const config = useRuntimeConfig();
const route = useRoute();
// filtered/search variants canonicalize to the clean listing to avoid duplicate-content
useSeoMeta({ title: () => t("products.title"), description: () => t("seo.productsDesc"), ogTitle: () => t("products.title"), ogDescription: () => t("seo.productsDesc") });
useHead(() => ({
  meta: Object.keys(route.query).some((k) => k !== "category") ? [{ name: "robots", content: "noindex, follow" }] : [],
}));
useHead({ script: [{ type: "application/ld+json", key: "ld-crumbs", innerHTML: jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: t("nav.home"), item: config.public.siteUrl + localePath("/") }, { "@type": "ListItem", position: 2, name: t("products.title"), item: config.public.siteUrl + localePath("/products") }] }) }] });
</script>

<template>
  <div>
    <header class="w page-head">
      <ol class="crumbs"><li><NuxtLink :to="localePath('/')">{{ t("nav.home") }}</NuxtLink></li><li aria-current="page">{{ t("products.title") }}</li></ol>
      <h1 class="h1">{{ t("products.title") }}</h1>
      <p class="lead">{{ t("products.lead") }}</p>
    </header>
    <section class="w" style="padding-bottom: 72px"><ProductBrowser /></section>
  </div>
</template>
