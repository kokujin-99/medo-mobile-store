<script setup lang="ts">
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.account" });
const { t, tv } = useAdminI18n();
const api = useAdminApi();
const toast = useToast();
const { user } = useUserSession();
const current = ref("");
const next = ref("");
const confirmPw = ref("");
const busy = ref(false);
async function save() {
  if (next.value !== confirmPw.value) return toast.push(t("acc.mismatch"), true);
  busy.value = true;
  try { await api("/api/admin/password", { method: "POST", body: { current: current.value, next: next.value } }); toast.push(t("acc.changed")); current.value = next.value = confirmPw.value = ""; }
  finally { busy.value = false; }
}
</script>

<template>
  <form class="panel" style="max-width: 520px" novalidate @submit.prevent="save">
    <h2>{{ t("acc.change") }}</h2>
    <p class="mu sm">{{ t("acc.signedIn", { email: user?.email || "", role: user?.role ? tv("role", user.role) : "" }) }}</p>
    <label for="cp">{{ t("acc.current") }}</label><input id="cp" dir="ltr" v-model="current" type="password" autocomplete="current-password" />
    <label for="np">{{ t("acc.new") }}</label><input id="np" dir="ltr" v-model="next" type="password" minlength="12" autocomplete="new-password" />
    <label for="cf">{{ t("acc.confirm") }}</label><input id="cf" dir="ltr" v-model="confirmPw" type="password" autocomplete="new-password" />
    <div class="savebar"><button class="btn btn-dark" type="submit" :disabled="busy || next.length < 12">{{ t("acc.update") }}</button></div>
  </form>
</template>
