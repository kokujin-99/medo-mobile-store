<script setup lang="ts">
import type { ProductList } from "#shared/types";
/**
 * Listing with search, category chips, brand/condition/sort filters and "load more".
 * All filter state lives in the URL query so results are shareable, crawlable and back-button safe.
 */
const props = defineProps<{ category?: string }>();
const { t, locale } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const { data: site } = useSite();
const { tx } = useLoc();

const qs = (k: string) => (typeof route.query[k] === "string" ? (route.query[k] as string) : "");
const search = ref(qs("q"));
const filtersOpen = ref(false);
const cat = computed(() => props.category || qs("category"));
const params = computed(() => ({
  q: qs("q") || undefined,
  category: cat.value || undefined,
  brand: qs("brand") || undefined,
  condition: qs("condition") || undefined,
  sort: qs("sort") || "featured",
  locale: locale.value,
}));
const pages = ref(1);
const extra = ref<ProductList["items"]>([]);
const key = computed(() => `products:${JSON.stringify(params.value)}`);
const { data, status, error, refresh } = await useFetch<ProductList>("/api/products", { key, query: params, watch: [params] });
watch(params, () => { pages.value = 1; extra.value = []; });

const items = computed(() => [...(data.value?.items || []), ...extra.value]);
const total = computed(() => data.value?.total || 0);
const loadingMore = ref(false);
async function more() {
  loadingMore.value = true;
  try {
    const r = await $fetch<ProductList>("/api/products", { query: { ...params.value, page: pages.value + 1 } });
    pages.value++;
    extra.value = [...extra.value, ...r.items];
  } finally {
    loadingMore.value = false;
  }
}

function setQuery(patch: Record<string, string | undefined>) {
  const q = { ...route.query, ...patch };
  for (const k of Object.keys(q)) if (!q[k]) delete q[k];
  router.replace({ query: q });
}
let timer: ReturnType<typeof setTimeout> | undefined;
watch(search, (v) => { clearTimeout(timer); timer = setTimeout(() => setQuery({ q: v.trim().slice(0, 60) || undefined }), 280); });
watch(() => route.query.q, (v) => { if ((v || "") !== search.value.trim()) search.value = (v as string) || ""; });

const chips = computed(() => [
  { slug: "", label: t("products.all"), count: undefined as number | undefined },
  { slug: "phones", label: t("products.phones"), count: undefined },
  { slug: "acc", label: t("products.acc"), count: undefined },
  ...(site.value?.categories || []).map((c) => ({ slug: c.slug, label: tx(c, "name"), count: c.count })),
]);
const chipTo = (slug: string) => {
  if (!slug) return localePath({ path: "/products", query: { ...route.query, category: undefined } });
  if (slug === "phones" || slug === "acc") return localePath({ path: "/products", query: { ...route.query, category: slug } });
  return localePath({ path: `/category/${slug}`, query: { ...route.query, category: undefined } });
};
const activeFilters = computed(() => ["q", "brand", "condition"].filter((k) => qs(k)).length + (qs("sort") && qs("sort") !== "featured" ? 1 : 0));
const clear = () => { search.value = ""; router.replace({ query: {} }); };
</script>

<template>
  <div>
    <div class="chips" role="list" :aria-label="t('products.category')">
      <NuxtLink v-for="c in chips" :key="c.slug" role="listitem" class="chip" :class="{ on: cat === c.slug }" :to="chipTo(c.slug)" :aria-current="cat === c.slug ? 'page' : undefined">
        {{ c.label }} <span v-if="c.count" class="n">{{ c.count }}</span>
      </NuxtLink>
    </div>

    <div class="toolbar">
      <label class="search">
        <AppIcon name="search" />
        <span class="sr">{{ t("products.search") }}</span>
        <input v-model="search" type="search" :placeholder="t('products.search')" maxlength="60" autocomplete="off" enterkeyhint="search" />
        <button v-if="search" type="button" class="ib clr" :aria-label="t('products.clear')" @click="search = ''"><AppIcon name="x" /></button>
      </label>
      <button type="button" class="ib ftoggle" :aria-expanded="filtersOpen" :aria-label="t('products.filters')" @click="filtersOpen = !filtersOpen">
        <AppIcon name="filter" /><span v-if="activeFilters" class="badge">{{ activeFilters }}</span>
      </button>
      <div class="filters" :class="{ open: filtersOpen }">
        <label class="sr" for="f-brand">{{ t("products.brand") }}</label>
        <select id="f-brand" :value="qs('brand')" @change="setQuery({ brand: ($event.target as HTMLSelectElement).value })">
          <option value="">{{ t("products.allBrands") }}</option>
          <option v-for="b in data?.brands || []" :key="b" :value="b">{{ b }}</option>
        </select>
        <label class="sr" for="f-cond">{{ t("products.condition") }}</label>
        <select id="f-cond" :value="qs('condition')" @change="setQuery({ condition: ($event.target as HTMLSelectElement).value })">
          <option value="">{{ t("products.anyCondition") }}</option>
          <option value="new">{{ t("common.new") }}</option>
          <option value="used">{{ t("common.used") }}</option>
          <option value="refurbished">{{ t("common.refurbished") }}</option>
        </select>
        <label class="sr" for="f-sort">{{ t("products.sort") }}</label>
        <select id="f-sort" :value="qs('sort') || 'featured'" @change="setQuery({ sort: ($event.target as HTMLSelectElement).value === 'featured' ? undefined : ($event.target as HTMLSelectElement).value })">
          <option v-for="s in SORTS" :key="s" :value="s">{{ t(`products.sorts.${s}`) }}</option>
        </select>
        <button type="button" class="btn btn-o" :disabled="!activeFilters" @click="clear">{{ t("products.clear") }}</button>
      </div>
    </div>

    <p class="count" role="status">{{ status === "pending" ? t("common.loading") : t("common.results", { n: total }, total) }}</p>

    <div v-if="error" class="empty">
      <p>{{ t("common.error") }}</p>
      <button type="button" class="btn btn-o" @click="refresh()">{{ t("common.retry") }}</button>
    </div>
    <div v-else-if="status === 'pending' && !items.length" class="grid">
      <ProductCardSkeleton v-for="i in 8" :key="i" />
    </div>
    <TransitionGroup v-else tag="div" name="list" class="grid">
      <ProductCard v-for="(p, i) in items" :key="p.id" :p="p" :eager="i < 4" />
      <div v-if="!items.length" key="empty" class="empty">
        <span class="ic"><AppIcon name="search" /></span>
        <p>{{ t("products.empty") }}</p>
        <div class="row"><button type="button" class="btn btn-o" @click="clear">{{ t("products.clear") }}</button><button type="button" class="btn btn-wa" @click="useWizard().general()"><AppIcon name="wa" /><span>{{ t("common.askAny") }}</span></button></div>
      </div>
    </TransitionGroup>

    <div v-if="items.length < total" class="more">
      <button type="button" class="btn btn-dark btn-lg" :disabled="loadingMore" @click="more">{{ loadingMore ? t("common.loading") : t("products.more") }}</button>
    </div>
  </div>
</template>
