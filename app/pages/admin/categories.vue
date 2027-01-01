<script setup lang="ts">
import type { Category } from "#shared/types";
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.categories" });
const { t, lang } = useAdminI18n();
const api = useAdminApi();
const toast = useToast();
const { user } = useUserSession();
const { data, refresh } = await useAsyncData("adm-cats", () => api<Category[]>("/api/admin/categories"), { server: false });
const ICON_LIST = ICONS;
const edit = ref<Partial<Category> | null>(null);
const busy = ref(false);
const openNew = () => (edit.value = { slug: "", name_en: "", name_ar: "", icon: "phone", group_key: "acc", sort: (data.value?.length || 0) });
async function save() {
  if (!edit.value) return;
  busy.value = true;
  const { id, count: _c, ...body } = edit.value as Category;
  try {
    if (id) await api(`/api/admin/categories/${id}`, { method: "PATCH", body: { slug: body.slug, name_en: body.name_en, name_ar: body.name_ar, icon: body.icon, group_key: body.group_key, sort: Number(body.sort) } });
    else await api("/api/admin/categories", { method: "POST", body: { ...body, sort: Number(body.sort) } });
    toast.push(t("c.saved"));
    edit.value = null;
    refresh();
  } finally { busy.value = false; }
}
async function del(c: Category) {
  if (!confirm(t("cat.confirmDelete", { name: lang.value === "ar" ? c.name_ar : c.name_en }))) return;
  await api(`/api/admin/categories/${c.id}`, { method: "DELETE" });
  toast.push(t("c.deleted"));
  refresh();
}
watch(() => edit.value?.name_en, (v) => { if (edit.value && !edit.value.id && v !== undefined) edit.value.slug = slugify(v); });
</script>

<template>
  <div>
    <div class="tbar"><span class="mu" style="flex: 1">{{ t("cat.lead") }}</span><button type="button" class="btn" @click="openNew"><AppIcon name="plus" /><span>{{ t("cat.new") }}</span></button></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th /><th>{{ t("cat.name") }}</th><th>{{ t("c.slug") }}</th><th>{{ t("cat.group") }}</th><th>{{ t("c.order") }}</th><th /></tr></thead>
      <tbody>
        <tr v-for="c in data || []" :key="c.id">
          <td><span class="cat-ic" style="display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--orange-soft); color: var(--orange-ink)"><AppIcon :name="c.icon" /></span></td>
          <td class="nm">{{ lang === "ar" ? c.name_ar : c.name_en }}<small>{{ lang === "ar" ? c.name_en : c.name_ar }}</small></td>
          <td><code>{{ c.slug }}</code></td><td>{{ c.group_key === "phones" ? t("cat.phones") : t("cat.acc") }}</td><td>{{ c.sort }}</td>
          <td><div class="acts"><button type="button" class="ib" :aria-label="t('c.edit')" @click="edit = { ...c }"><AppIcon name="edit" /></button><button v-if="user?.role === 'owner'" type="button" class="ib" :aria-label="t('c.delete')" @click="del(c)"><AppIcon name="trash" /></button></div></td>
        </tr>
      </tbody>
    </table></div>
    <AdminModal :open="!!edit" :title="edit?.id ? t('cat.edit') : t('cat.new')" :busy="busy" @close="edit = null" @submit="save">
      <div v-if="edit" class="form-g">
        <div><label for="cne">{{ t("e.nameEn") }}</label><input id="cne" dir="ltr" v-model="edit.name_en" required maxlength="80" /></div>
        <div><label for="cna">{{ t("e.nameAr") }}</label><input id="cna" dir="rtl" v-model="edit.name_ar" required maxlength="80" /></div>
        <div><label for="csl">{{ t("c.slug") }} *</label><input id="csl" dir="ltr" v-model="edit.slug" required pattern="[a-z0-9-]+" maxlength="48" /></div>
        <div><label for="cic">{{ t("cat.icon") }}</label><select id="cic" v-model="edit.icon"><option v-for="i in ICON_LIST" :key="i" :value="i">{{ i }}</option></select></div>
        <div><label for="cgr">{{ t("cat.group") }}</label><select id="cgr" v-model="edit.group_key"><option value="phones">{{ t("cat.phones") }}</option><option value="acc">{{ t("cat.acc") }}</option></select></div>
        <div><label for="cso">{{ t("c.order") }}</label><input id="cso" v-model="edit.sort" type="number" /></div>
      </div>
    </AdminModal>
  </div>
</template>
