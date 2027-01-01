<script setup lang="ts">
const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const config = useRuntimeConfig();
const { data: site } = await useSite();
const { tx } = useLoc();
const slug = computed(() => String(route.params.slug || ""));
const cat = computed(() => site.value?.categories.find((c) => c.slug === slug.value));
if (!cat.value) throw createError({ statusCode: 404, statusMessage: "Category not found", fatal: true });
const name = computed(() => tx(cat.value, "name"));
const desc = computed(() => t("products.categoryLead", { category: name.value }));

useSeoMeta({ title: name, description: desc, ogTitle: name, ogDescription: desc });
useHead(() => ({
  meta: Object.keys(route.query).length ? [{ name: "robots", content: "noindex, follow" }] : [],
  script: [{ type: "application/ld+json", key: "ld-crumbs", innerHTML: jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: t("nav.home"), item: config.public.siteUrl + localePath("/") },
    { "@type": "ListItem", position: 2, name: t("products.title"), item: config.public.siteUrl + localePath("/products") },
    { "@type": "ListItem", position: 3, name: name.value, item: config.public.siteUrl + localePath(`/category/${slug.value}`) },
  ] }) }],
}));
</script>

<template>
  <div>
    <header class="w page-head">
      <ol class="crumbs">
        <li><NuxtLink :to="localePath('/')">{{ t("nav.home") }}</NuxtLink></li>
        <li><NuxtLink :to="localePath('/products')">{{ t("products.title") }}</NuxtLink></li>
        <li aria-current="page">{{ name }}</li>
      </ol>
      <h1 class="h1">{{ name }}</h1>
      <p class="lead">{{ desc }}</p>
    </header>
    <section class="w" style="padding-bottom: 72px"><ProductBrowser :category="slug" /></section>
  </div>
</template>
