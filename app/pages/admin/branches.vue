<script setup lang="ts">
import type { Branch } from "#shared/types";
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.branches" });
const { t, lang } = useAdminI18n();
const nm = (b: Branch) => (lang.value === "ar" ? b.name_ar : b.name_en);
const api = useAdminApi();
const toast = useToast();
const { user } = useUserSession();
const { data, refresh } = await useAsyncData("adm-branches", () => api<Branch[]>("/api/admin/branches"), { server: false });
const edit = ref<Partial<Branch> | null>(null);
const busy = ref(false);
const FIELDS = ["slug", "name_en", "name_ar", "address_en", "address_ar", "hours_en", "hours_ar", "phone", "map_query", "active", "sort"] as const;
const openNew = () => (edit.value = { slug: "", name_en: "", name_ar: "", address_en: "", address_ar: "", hours_en: "", hours_ar: "", phone: "", map_query: "", active: true, sort: data.value?.length || 0 });
async function save() {
  if (!edit.value) return;
  busy.value = true;
  const body = Object.fromEntries(FIELDS.map((k) => [k, (edit.value as any)[k]]));
  body.sort = Number(body.sort) || 0;
  body.phone = String(body.phone || "").replace(/\D/g, "");
  try {
    if (edit.value.id) await api(`/api/admin/branches/${edit.value.id}`, { method: "PATCH", body });
    else await api("/api/admin/branches", { method: "POST", body });
    toast.push(t("c.saved"));
    edit.value = null;
    refresh();
  } finally { busy.value = false; }
}
async function toggle(b: Branch) { await api(`/api/admin/branches/${b.id}`, { method: "PATCH", body: { active: !b.active } }); b.active = !b.active; toast.push(t("c.saved")); }
async function del(b: Branch) { if (!confirm(t("br.confirmDelete", { name: nm(b) }))) return; await api(`/api/admin/branches/${b.id}`, { method: "DELETE" }); toast.push(t("c.deleted")); refresh(); }
</script>

<template>
  <div>
    <div class="tbar"><span class="mu" style="flex: 1">{{ t("br.lead") }}</span><button type="button" class="btn" @click="openNew"><AppIcon name="plus" /><span>{{ t("br.new") }}</span></button></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>{{ t("br.branch") }}</th><th>{{ t("br.whatsapp") }}</th><th>{{ t("br.mapQuery") }}</th><th>{{ t("br.active") }}</th><th /></tr></thead>
      <tbody>
        <tr v-for="b in data || []" :key="b.id">
          <td class="nm">{{ nm(b) }}<small>{{ (lang === "ar" ? b.address_ar : b.address_en) || t("br.noAddress") }}</small></td>
          <td><bdi dir="ltr">+{{ b.phone }}</bdi></td>
          <td class="sm mu" style="max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{ b.map_query || "—" }}</td>
          <td><label class="sw"><input type="checkbox" :checked="b.active" :aria-label="`${t('br.active')}: ${nm(b)}`" @change="toggle(b)" /><span /></label></td>
          <td><div class="acts"><button type="button" class="ib" :aria-label="t('c.edit')" @click="edit = { ...b }"><AppIcon name="edit" /></button><button v-if="user?.role === 'owner'" type="button" class="ib" :aria-label="t('c.delete')" @click="del(b)"><AppIcon name="trash" /></button></div></td>
        </tr>
      </tbody>
    </table></div>
    <AdminModal :open="!!edit" :title="edit?.id ? t('br.edit') : t('br.new')" :busy="busy" @close="edit = null" @submit="save">
      <div v-if="edit" class="form-g">
        <div><label for="bne">{{ t("e.nameEn") }}</label><input id="bne" dir="ltr" v-model="edit.name_en" required maxlength="80" @input="!edit.id && (edit.slug = slugify(edit.name_en || ''))" /></div>
        <div><label for="bna">{{ t("e.nameAr") }}</label><input id="bna" dir="rtl" v-model="edit.name_ar" required maxlength="80" /></div>
        <div><label for="bae">{{ t("br.addrEn") }}</label><input id="bae" dir="ltr" v-model="edit.address_en" maxlength="200" /></div>
        <div><label for="baa">{{ t("br.addrAr") }}</label><input id="baa" dir="rtl" v-model="edit.address_ar" maxlength="200" /></div>
        <div><label for="bhe">{{ t("br.hoursEn") }}</label><input id="bhe" v-model="edit.hours_en" dir="ltr" maxlength="120" placeholder="Daily 11:00–01:00" /></div>
        <div><label for="bha">{{ t("br.hoursAr") }}</label><input id="bha" v-model="edit.hours_ar" dir="rtl" maxlength="120" placeholder="يوميًا 11:00–01:00" /></div>
        <div><label for="bph">{{ t("br.phone") }}</label><input id="bph" dir="ltr" v-model="edit.phone" inputmode="numeric" maxlength="15" placeholder="201xxxxxxxxx" /><p class="hint">{{ t("br.phoneHint") }}</p></div>
        <div><label for="bmq">{{ t("br.mapQuery") }}</label><input id="bmq" dir="ltr" v-model="edit.map_query" maxlength="120" placeholder="29.9423,30.9187" /><p class="hint">{{ t("br.mapHint") }}</p></div>
        <div><label for="bsl">{{ t("c.slug") }} *</label><input id="bsl" dir="ltr" v-model="edit.slug" maxlength="48" /></div>
        <div><label for="bso">{{ t("c.order") }}</label><input id="bso" v-model="edit.sort" type="number" /></div>
        <label class="chk full"><span class="sw"><input v-model="edit.active" type="checkbox" /><span /></span>{{ t("br.activeLabel") }}</label>
      </div>
    </AdminModal>
  </div>
</template>
