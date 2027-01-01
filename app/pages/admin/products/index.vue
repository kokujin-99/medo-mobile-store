<script setup lang="ts">
import type { Product, Category } from "#shared/types";
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.products" });
const api = useAdminApi();
const toast = useToast();
const img = useImg();
const route = useRoute();
const { t, tv, lang } = useAdminI18n();
const q = ref("");
const status = ref((route.query.status as string) || "all");
const category = ref("");
const page = ref(1);
const per = 25;
const qd = refDebounced(q, 300);
const { data: cats } = await useAsyncData("adm-cats", () => api<Category[]>("/api/admin/categories"), { server: false });
const { data, pending, refresh } = await useAsyncData(
  "adm-products",
  () => api<{ items: Product[]; total: number }>("/api/admin/products", { query: { q: qd.value || undefined, status: status.value, category: category.value || undefined, page: page.value, per } }),
  { server: false, watch: [qd, status, category, page] },
);
watch([qd, status, category], () => (page.value = 1));
const pages = computed(() => Math.max(1, Math.ceil((data.value?.total || 0) / per)));
const nm = (o: { name_en: string; name_ar: string } | null | undefined) => (o ? (lang.value === "ar" ? o.name_ar : o.name_en) || o.name_en : "");

async function patch(p: Product, body: Partial<Product>) {
  const old = { ...p };
  Object.assign(p, body);
  try { await api(`/api/admin/products/${p.id}`, { method: "PATCH", body }); toast.push(t("c.saved")); } catch { Object.assign(p, old); }
}
async function dup(p: Product) {
  const r = await api<{ id: string }>(`/api/admin/products/${p.id}/duplicate`, { method: "POST" });
  toast.push(t("p.duplicated"));
  await navigateTo(`/admin/products/${r.id}`);
}
async function del(p: Product) {
  if (!confirm(t("p.confirmDelete", { name: nm(p) }))) return;
  await api(`/api/admin/products/${p.id}`, { method: "DELETE" });
  toast.push(t("c.deleted"));
  refresh();
}
const price = (n: number | null) => (n == null ? "—" : n.toLocaleString(lang.value === "ar" ? "ar-EG" : "en-US") + (lang.value === "ar" ? " ج.م" : " EGP"));
</script>

<template>
  <div>
    <div class="tbar">
      <label class="search"><AppIcon name="search" /><span class="sr">{{ t("c.search") }}</span><input v-model="q" type="search" :placeholder="t('p.searchPh')" maxlength="60" /></label>
      <select v-model="status" :aria-label="t('p.status')">
        <option value="all">{{ t("c.all") }}</option><option value="published">{{ t("p.published") }}</option><option value="draft">{{ t("p.drafts") }}</option><option value="featured">{{ t("p.featured") }}</option><option value="noprice">{{ t("p.noPrice") }}</option>
      </select>
      <select v-model="category" :aria-label="t('e.category')"><option value="">{{ t("p.allCats") }}</option><option v-for="c in cats || []" :key="c.id" :value="c.id">{{ nm(c) }}</option></select>
      <NuxtLink class="btn" to="/admin/products/new"><AppIcon name="plus" /><span>{{ t("p.new") }}</span></NuxtLink>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th /><th>{{ t("p.product") }}</th><th>{{ t("p.price") }}</th><th>{{ t("p.stock") }}</th><th>{{ t("p.live") }}</th><th>{{ t("p.featured") }}</th><th><span class="sr">{{ t("c.actions") }}</span></th></tr></thead>
        <tbody>
          <tr v-if="pending && !data"><td colspan="7"><div class="sk" style="height: 120px" /></td></tr>
          <tr v-for="p in data?.items || []" :key="p.id">
            <td><img v-if="p.images[0]" class="th" :src="img(p.images[0].path)" alt="" width="52" height="52" loading="lazy" /><div v-else class="th" /></td>
            <td class="nm"><NuxtLink :to="`/admin/products/${p.id}`">{{ nm(p) }}</NuxtLink><small>{{ p.brand || "—" }} · {{ nm(p.category) }} · <bdi dir="ltr">{{ p.sku || p.slug }}</bdi></small></td>
            <td><bdi>{{ price(p.price) }}</bdi><span v-if="p.price != null && !p.price_verified" class="pill warn" style="margin-inline-start: 6px">{{ t("p.unverified") }}</span></td>
            <td><span class="pill" :class="{ ok: p.stock_status === 'in_stock', warn: p.stock_status === 'low', err: p.stock_status === 'out' }">{{ tv("stock", p.stock_status) }}</span></td>
            <td><label class="sw"><input type="checkbox" :checked="p.published" :aria-label="`${t('p.published')}: ${nm(p)}`" @change="patch(p, { published: !p.published })" /><span /></label></td>
            <td><label class="sw"><input type="checkbox" :checked="p.featured" :aria-label="`${t('p.featured')}: ${nm(p)}`" @change="patch(p, { featured: !p.featured })" /><span /></label></td>
            <td><div class="acts">
              <NuxtLink class="ib" :to="`/admin/products/${p.id}`" :aria-label="t('c.edit')"><AppIcon name="edit" /></NuxtLink>
              <button type="button" class="ib" :aria-label="t('p.duplicate')" @click="dup(p)"><AppIcon name="copy" /></button>
              <a class="ib" :href="`${lang === 'ar' ? '/ar' : ''}/products/${p.slug}`" target="_blank" rel="noopener" :aria-label="t('c.view')"><AppIcon name="ext" /></a>
              <button type="button" class="ib" :aria-label="t('c.delete')" @click="del(p)"><AppIcon name="trash" /></button>
            </div></td>
          </tr>
          <tr v-if="data && !data.items.length"><td colspan="7" class="mu" style="text-align: center; padding: 40px">{{ t("p.none") }}</td></tr>
        </tbody>
      </table>
    </div>
    <div class="pager">
      <span>{{ t("p.pager", { n: data?.total || 0, p: page, t: pages }) }}</span>
      <button type="button" class="ib" :disabled="page <= 1" :aria-label="t('c.prev')" @click="page--"><AppIcon name="back" class="flip" /></button>
      <button type="button" class="ib" :disabled="page >= pages" :aria-label="t('c.next')" @click="page++"><AppIcon name="next" class="flip" /></button>
    </div>
  </div>
</template>
