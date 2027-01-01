<script setup lang="ts">
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.admins" });
const { t, tv, fmtDate } = useAdminI18n();
const api = useAdminApi();
const toast = useToast();
const { user } = useUserSession();
const { data, refresh } = await useAsyncData("adm-users", () => api<{ id: string; email: string; role: string; last_sign_in_at: string | null }[]>("/api/admin/users"), { server: false });
const form = ref<{ email: string; password: string; role: "editor" | "owner" } | null>(null);
const busy = ref(false);
const gen = () => { const a = new Uint8Array(18); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/[+/=]/g, "").slice(0, 20); };
async function add() {
  if (!form.value) return;
  busy.value = true;
  try { await api("/api/admin/users", { method: "POST", body: form.value }); toast.push(t("u.created")); form.value = null; refresh(); }
  finally { busy.value = false; }
}
async function del(u: { id: string; email: string }) { if (!confirm(t("u.confirmRemove", { email: u.email }))) return; await api(`/api/admin/users/${u.id}`, { method: "DELETE" }); refresh(); }
</script>

<template>
  <div>
    <div class="tbar"><span class="mu" style="flex: 1">{{ t("u.lead") }}</span><button type="button" class="btn" @click="form = { email: '', password: gen(), role: 'editor' }"><AppIcon name="plus" /><span>{{ t("u.add") }}</span></button></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>{{ t("u.email") }}</th><th>{{ t("u.role") }}</th><th>{{ t("u.lastSignIn") }}</th><th /></tr></thead>
      <tbody><tr v-for="u in data || []" :key="u.id">
        <td class="nm">{{ u.email }}<small v-if="u.id === user?.id">{{ t("c.you") }}</small></td>
        <td><span class="pill" :class="{ o: u.role === 'owner' }">{{ tv('role', u.role) }}</span></td>
        <td class="mu sm">{{ u.last_sign_in_at ? fmtDate(u.last_sign_in_at) : t("c.never") }}</td>
        <td><div class="acts"><button v-if="u.id !== user?.id" type="button" class="ib" :aria-label="t('u.remove')" @click="del(u)"><AppIcon name="trash" /></button></div></td>
      </tr></tbody>
    </table></div>
    <AdminModal :open="!!form" :title="t('u.add')" :busy="busy" :submit-label="t('c.create')" @close="form = null" @submit="add">
      <template v-if="form">
        <label for="ue">{{ t("u.email") }}</label><input id="ue" dir="ltr" v-model="form.email" type="email" required autocomplete="off" />
        <label for="up">{{ t("u.tempPw") }}</label><input id="up" dir="ltr" v-model="form.password" minlength="12" autocomplete="new-password" />
        <p class="hint">{{ t("u.pwHint") }}</p>
        <label for="ur">{{ t("u.role") }}</label><select id="ur" v-model="form.role"><option value="editor">{{ t("u.editor") }}</option><option value="owner">{{ t("u.owner") }}</option></select>
      </template>
    </AdminModal>
  </div>
</template>
