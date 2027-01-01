<script setup lang="ts">
import type { SiteSettings } from "#shared/types";
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.settings" });
const { t } = useAdminI18n();
const api = useAdminApi();
const toast = useToast();
const form = reactive<SiteSettings>({ store_name: "", whatsapp: "", email: null, city_en: "", city_ar: "", announcement_en: "", announcement_ar: "", facebook: null, instagram: null, tiktok: null });
const busy = ref(false);
onMounted(async () => Object.assign(form, await api<SiteSettings>("/api/admin/settings")));
const nul = (v: string | null) => (v && v.trim() ? v.trim() : null);
async function save() {
  busy.value = true;
  try {
    await api("/api/admin/settings", { method: "PUT", body: { ...form, whatsapp: form.whatsapp.replace(/\D/g, ""), email: nul(form.email), facebook: nul(form.facebook), instagram: nul(form.instagram), tiktok: nul(form.tiktok) } });
    toast.push(t("set.saved"));
  } finally { busy.value = false; }
}
</script>

<template>
  <form class="panel" novalidate @submit.prevent="save">
    <h2>{{ t("set.store") }}</h2>
    <div class="form-g">
      <div><label for="sn">{{ t("set.name") }}</label><input id="sn" v-model="form.store_name" maxlength="80" /></div>
      <div><label for="sw">{{ t("set.wa") }}</label><input id="sw" dir="ltr" v-model="form.whatsapp" inputmode="numeric" maxlength="15" /><p class="hint">{{ t("set.waHint") }}</p></div>
      <div><label for="se">{{ t("set.email") }}</label><input id="se" dir="ltr" v-model="form.email" type="email" maxlength="254" /></div>
      <div />
      <div><label for="ce">{{ t("set.cityEn") }}</label><input id="ce" dir="ltr" v-model="form.city_en" maxlength="120" /></div>
      <div><label for="ca">{{ t("set.cityAr") }}</label><input id="ca" dir="rtl" v-model="form.city_ar" maxlength="120" /></div>
      <div><label for="ae">{{ t("set.annEn") }}</label><input id="ae" v-model="form.announcement_en" dir="ltr" maxlength="160" :placeholder="t('set.annPh')" /></div>
      <div><label for="aa">{{ t("set.annAr") }}</label><input id="aa" v-model="form.announcement_ar" dir="rtl" maxlength="160" :placeholder="t('set.annPh')" /></div>
      <div><label for="fb">{{ t("set.fb") }}</label><input id="fb" dir="ltr" v-model="form.facebook" type="url" placeholder="https://facebook.com/…" /></div>
      <div><label for="ig">{{ t("set.ig") }}</label><input id="ig" dir="ltr" v-model="form.instagram" type="url" placeholder="https://instagram.com/…" /></div>
      <div><label for="tt">{{ t("set.tt") }}</label><input id="tt" dir="ltr" v-model="form.tiktok" type="url" placeholder="https://tiktok.com/@…" /></div>
    </div>
    <div class="savebar"><button class="btn btn-dark" type="submit" :disabled="busy">{{ busy ? t("c.saving") : t("set.saveBtn") }}</button></div>
  </form>
</template>
