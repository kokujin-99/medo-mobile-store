<script setup lang="ts">
import type { Product, Category, ProductImage } from "#shared/types";
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.editProduct" });
const { t, lang } = useAdminI18n();
const route = useRoute();
const api = useAdminApi();
const toast = useToast();
const img = useImg();
const id = computed(() => String(route.params.id));
const isNew = computed(() => id.value === "new");

const blank = () => ({
  slug: "", sku: null as string | null, category_id: "", brand: "", name_en: "", name_ar: "", description_en: "", description_ar: "",
  specs: "", storage: "", condition: "new", price: null as number | null, compare_at: null as number | null, price_verified: false,
  stock_status: "ask", featured: false, published: true, sort: 0,
});
const form = reactive(blank());
const images = ref<ProductImage[]>([]);
const saved = ref("");
const slugTouched = ref(false);
const busy = ref(false);

const { data: cats } = await useAsyncData("adm-cats", () => api<Category[]>("/api/admin/categories"), { server: false });
async function load() {
  if (isNew.value) { Object.assign(form, blank()); images.value = []; saved.value = JSON.stringify(form); return; }
  const p = await api<Product>(`/api/admin/products/${id.value}`);
  for (const k of Object.keys(blank())) (form as any)[k] = (p as any)[k];
  images.value = p.images;
  slugTouched.value = true;
  saved.value = JSON.stringify(form);
}
onMounted(load);
watch(id, load);
watch(() => form.name_en, (v) => { if (!slugTouched.value) form.slug = slugify(v); });
watch(cats, (c) => { if (isNew.value && !form.category_id && c?.length) { form.category_id = c[0]!.id; saved.value = JSON.stringify(form); } }, { immediate: true });
const dirty = computed(() => saved.value !== "" && JSON.stringify(form) !== saved.value);

const num = (v: unknown) => (v === "" || v === null || v === undefined ? null : Number(v));
async function save() {
  busy.value = true;
  const body = { ...form, sku: form.sku || null, price: num(form.price), compare_at: num(form.compare_at), sort: Number(form.sort) || 0 };
  try {
    if (isNew.value) {
      const r = await api<{ id: string }>("/api/admin/products", { method: "POST", body });
      toast.push(t("e.created"));
      saved.value = JSON.stringify(form);
      await navigateTo(`/admin/products/${r.id}`, { replace: true });
    } else {
      await api(`/api/admin/products/${id.value}`, { method: "PATCH", body });
      saved.value = JSON.stringify(form);
      toast.push(t("c.saved"));
    }
  } finally {
    busy.value = false;
  }
}
onBeforeRouteLeave(() => (dirty.value ? confirm(t("c.discard")) : true));
function onKey(e: KeyboardEvent) { if ((e.metaKey || e.ctrlKey) && e.key === "s") { e.preventDefault(); if (!busy.value) save(); } }
onMounted(() => addEventListener("keydown", onKey));
onBeforeUnmount(() => removeEventListener("keydown", onKey));

// ---------- images: upload with progress, drag-reorder, delete ----------
const over = ref(false);
const fileInput = ref<HTMLInputElement>();
const uploads = ref<{ name: string; pct: number }[]>([]);
const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif", "image/gif"];
function upload(files: FileList | File[]) {
  const list = [...files].filter((f) => ACCEPT.includes(f.type) || /\.(jpe?g|png|webp|avif|heic|heif|gif)$/i.test(f.name));
  if (!list.length) return toast.push(t("e.badType"), true);
  const big = list.find((f) => f.size > 8 * 1024 * 1024);
  if (big) return toast.push(t("e.tooBig", { name: big.name }), true);
  if (images.value.length + list.length > 12) return toast.push(t("e.max"), true);
  for (const f of list) {
    const u = reactive({ name: f.name, pct: 0 });
    uploads.value.push(u);
    const fd = new FormData();
    fd.append("files", f);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin/products/${id.value}/images`);
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) u.pct = Math.round((e.loaded / e.total) * 95); };
    xhr.onloadend = () => {
      uploads.value = uploads.value.filter((x) => x !== u);
      if (xhr.status >= 200 && xhr.status < 300) { images.value = [...images.value, ...(xhr.response as ProductImage[])]; toast.push(t("e.uploaded", { name: f.name })); }
      else toast.push(xhr.response?.statusMessage ? useAdminI18n().server(xhr.response.statusMessage) : t("e.uploadFailed", { s: xhr.status }), true);
    };
    xhr.send(fd);
  }
}
function onDrop(e: DragEvent) { over.value = false; if (e.dataTransfer?.files?.length) upload(e.dataTransfer.files); }
function onPaste(e: ClipboardEvent) { const f = [...(e.clipboardData?.files || [])]; if (f.length && !isNew.value) upload(f); }
onMounted(() => addEventListener("paste", onPaste));
onBeforeUnmount(() => removeEventListener("paste", onPaste));

async function persistOrder() {
  await api(`/api/admin/products/${id.value}/images/order`, { method: "PUT", body: { ids: images.value.map((i) => i.id) } });
  toast.push(t("e.orderSaved"));
}
function move(i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= images.value.length) return;
  const a = [...images.value];
  [a[i], a[j]] = [a[j]!, a[i]!];
  images.value = a;
  persistOrder();
}
const dragI = ref(-1);
const overI = ref(-1);
function dragEnd() {
  if (dragI.value >= 0 && overI.value >= 0 && dragI.value !== overI.value) {
    const a = [...images.value];
    const [m] = a.splice(dragI.value, 1);
    a.splice(overI.value, 0, m!);
    images.value = a;
    persistOrder();
  }
  dragI.value = overI.value = -1;
}
async function delImg(im: ProductImage) {
  if (!confirm(t("e.confirmPhoto"))) return;
  await api(`/api/admin/products/${id.value}/images/${im.id}`, { method: "DELETE" });
  images.value = images.value.filter((x) => x.id !== im.id);
  toast.push(t("e.photoDeleted"));
}
</script>

<template>
  <form class="editor" novalidate @submit.prevent="save">
    <div>
      <section class="panel">
        <h2>{{ t("e.details") }}</h2>
        <div class="form-g">
          <div><label for="ne">{{ t("e.nameEn") }}</label><input id="ne" v-model="form.name_en" dir="ltr" required maxlength="160" /></div>
          <div><label for="na">{{ t("e.nameAr") }}</label><input id="na" v-model="form.name_ar" dir="rtl" required maxlength="160" lang="ar" /></div>
          <div><label for="de">{{ t("e.descEn") }}</label><textarea id="de" dir="ltr" v-model="form.description_en" rows="5" maxlength="4000" /></div>
          <div><label for="da">{{ t("e.descAr") }}</label><textarea id="da" dir="rtl" v-model="form.description_ar" rows="5" maxlength="4000" lang="ar" /></div>
          <div><label for="br">{{ t("e.brand") }}</label><input id="br" v-model="form.brand" maxlength="60" :placeholder="t('e.brandPh')" /></div>
          <div><label for="ct">{{ t("e.category") }}</label><select id="ct" v-model="form.category_id" required><option v-for="c in cats || []" :key="c.id" :value="c.id">{{ lang === "ar" ? c.name_ar : c.name_en }}</option></select></div>
          <div><label for="sp">{{ t("e.specs") }}</label><input id="sp" v-model="form.specs" dir="ltr" maxlength="200" placeholder="25W PD · USB-C" /></div>
          <div><label for="st">{{ t("e.storage") }}</label><input id="st" v-model="form.storage" dir="ltr" maxlength="40" placeholder="128 GB" /></div>
        </div>
      </section>

      <section class="panel">
        <h2>{{ t("e.photos") }}</h2>
        <p v-if="isNew" class="note">{{ t("e.saveFirst") }}</p>
        <template v-else>
          <div class="drop" :class="{ over }" role="button" tabindex="0" @click="fileInput?.click()" @keydown.enter.prevent="fileInput?.click()" @keydown.space.prevent="fileInput?.click()" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="onDrop">
            <AppIcon name="upload" />
            <b>{{ t("e.drop") }}</b>
            <span class="sm">{{ t("e.dropHint") }}</span>
            <input ref="fileInput" type="file" multiple :accept="ACCEPT.join(',')" hidden @change="upload(($event.target as HTMLInputElement).files!); ($event.target as HTMLInputElement).value = ''" />
          </div>
          <TransitionGroup tag="div" name="list" class="imgs">
            <div
              v-for="(im, i) in images" :key="im.id" class="imgc" :class="{ cover: i === 0, dragging: dragI === i, target: overI === i && dragI !== i }"
              draggable="true" @dragstart="dragI = i" @dragenter.prevent="overI = i" @dragover.prevent @dragend="dragEnd"
            >
              <img :src="img(im.path)" alt="" loading="lazy" />
              <span v-if="i === 0" class="pill o cv">{{ t("e.cover") }}</span>
              <div class="ctl">
                <button type="button" :aria-label="t('e.moveEarlier', { n: i + 1 })" :disabled="i === 0" @click="move(i, -1)"><AppIcon name="back" class="flip" /></button>
                <button type="button" :aria-label="t('e.deletePhoto', { n: i + 1 })" @click="delImg(im)"><AppIcon name="trash" /></button>
                <button type="button" :aria-label="t('e.moveLater', { n: i + 1 })" :disabled="i === images.length - 1" @click="move(i, 1)"><AppIcon name="next" class="flip" /></button>
              </div>
            </div>
            <div v-for="u in uploads" :key="'u' + u.name" class="imgc up"><div style="width: 100%; display: grid; justify-items: center; gap: 8px"><span class="sm mu">{{ u.pct }}%</span><div class="prog"><i :style="{ width: u.pct + '%' }" /></div></div></div>
          </TransitionGroup>
          <p class="hint">{{ t("e.reorderHint") }}</p>
        </template>
      </section>
    </div>

    <aside>
      <section class="panel">
        <h2>{{ t("e.pricing") }}</h2>
        <label for="pr">{{ t("e.price") }}</label><input id="pr" v-model="form.price" dir="ltr" type="number" min="0" step="0.01" inputmode="decimal" :placeholder="t('e.pricePh')" />
        <label for="ca">{{ t("e.compare") }}</label><input id="ca" v-model="form.compare_at" dir="ltr" type="number" min="0" step="0.01" inputmode="decimal" />
        <label class="chk"><span class="sw"><input v-model="form.price_verified" type="checkbox" /><span /></span>{{ t("e.verified") }}</label>
        <label for="ss">{{ t("e.stock") }}</label>
        <select id="ss" v-model="form.stock_status"><option value="ask">{{ t("e.stockAsk") }}</option><option value="in_stock">{{ t("e.stockIn") }}</option><option value="low">{{ t("e.stockLow") }}</option><option value="out">{{ t("e.stockOut") }}</option></select>
        <label for="cd">{{ t("e.condition") }}</label>
        <select id="cd" v-model="form.condition"><option value="new">{{ t("e.condNew") }}</option><option value="used">{{ t("e.condUsed") }}</option><option value="refurbished">{{ t("e.condRef") }}</option></select>
      </section>
      <section class="panel">
        <h2>{{ t("e.visibility") }}</h2>
        <label class="chk"><span class="sw"><input v-model="form.published" type="checkbox" /><span /></span>{{ t("e.published") }}</label>
        <label class="chk"><span class="sw"><input v-model="form.featured" type="checkbox" /><span /></span>{{ t("e.featured") }}</label>
        <label for="sl">{{ t("e.slug") }}</label><input id="sl" dir="ltr" v-model="form.slug" pattern="[a-z0-9-]+" maxlength="96" required @input="slugTouched = true" />
        <p class="hint" dir="ltr">/products/{{ form.slug || "…" }}</p>
        <label for="sk">{{ t("e.sku") }}</label><input id="sk" dir="ltr" v-model="form.sku" maxlength="32" />
        <label for="so">{{ t("e.sort") }}</label><input id="so" v-model="form.sort" type="number" step="1" />
      </section>
    </aside>

    <div class="savebar" style="grid-column: 1 / -1">
      <span v-if="dirty" class="dirty">{{ t("e.unsaved") }}</span>
      <NuxtLink class="btn btn-o" to="/admin/products">{{ t("c.back") }}</NuxtLink>
      <a v-if="!isNew" class="btn btn-o" :href="`/products/${form.slug}`" target="_blank" rel="noopener"><AppIcon name="ext" /><span>{{ t("c.view") }}</span></a>
      <button class="btn btn-dark" type="submit" :disabled="busy || !form.name_en || !form.name_ar || !form.slug || !form.category_id">{{ busy ? t("c.saving") : isNew ? t("e.createBtn") : t("e.saveBtn") }}</button>
    </div>
  </form>
</template>
