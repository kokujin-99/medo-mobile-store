<script setup lang="ts">
import type { ProductList } from "#shared/types";
const { t } = useI18n();
const localePath = useLocalePath();
const fav = useFavorites();
useSeoMeta({ title: () => t("products.savedTitle"), robots: "noindex, follow" });

const saved = ref<ProductList["items"]>([]);
const recent = ref<ProductList["items"]>([]);
const loading = ref(true);
async function load() {
  loading.value = true;
  const slugs = [...new Set([...fav.saved.value, ...fav.recent.value])];
  if (!slugs.length) { saved.value = []; recent.value = []; loading.value = false; return; }
  try {
    const r = await $fetch<ProductList>("/api/products", { query: { slugs: slugs.join(","), per: 48 } });
    const by = new Map(r.items.map((p) => [p.slug, p]));
    saved.value = fav.saved.value.map((s) => by.get(s)!).filter(Boolean);
    recent.value = fav.recent.value.filter((s) => !fav.saved.value.includes(s)).map((s) => by.get(s)!).filter(Boolean);
  } finally {
    loading.value = false;
  }
}
onMounted(load);
watch(() => fav.saved.value.length, () => { saved.value = saved.value.filter((p) => fav.has(p.slug)); });
</script>

<template>
  <div>
    <header class="w page-head">
      <h1 class="h1">{{ t("products.savedTitle") }}</h1>
    </header>
    <section class="w" style="padding-bottom: 72px">
      <div v-if="loading" class="grid"><ProductCardSkeleton v-for="i in 4" :key="i" /></div>
      <template v-else>
        <TransitionGroup v-if="saved.length" tag="div" name="list" class="grid">
          <ProductCard v-for="p in saved" :key="p.id" :p="p" />
        </TransitionGroup>
        <div v-else class="empty">
          <span class="ic"><AppIcon name="heart" /></span>
          <p>{{ t("products.savedEmpty") }}</p>
          <NuxtLink class="btn" :to="localePath('/products')">{{ t("common.explore") }}</NuxtLink>
        </div>
        <template v-if="recent.length">
          <h2 class="h2" style="margin: 56px 0 24px">{{ t("products.recently") }}</h2>
          <div class="grid"><ProductCard v-for="p in recent" :key="p.id" :p="p" /></div>
        </template>
      </template>
    </section>
  </div>
</template>
