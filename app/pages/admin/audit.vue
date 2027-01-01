<script setup lang="ts">
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.audit" });
const { t, fmtDate } = useAdminI18n();
const api = useAdminApi();
const { data, pending } = await useAsyncData("adm-audit", () => api<any[]>("/api/admin/audit"), { server: false });
</script>

<template>
  <div class="tbl-wrap">
    <table class="tbl">
      <thead><tr><th>{{ t("a.when") }}</th><th>{{ t("a.who") }}</th><th>{{ t("a.action") }}</th><th>{{ t("a.entity") }}</th><th>{{ t("a.details") }}</th></tr></thead>
      <tbody>
        <tr v-if="pending"><td colspan="5"><div class="sk" style="height: 100px" /></td></tr>
        <tr v-for="r in data || []" :key="r.id">
          <td class="mu sm" style="white-space: nowrap">{{ fmtDate(r.created_at) }}</td>
          <td class="sm">{{ r.actor_email }}</td>
          <td><span class="pill" :class="{ err: r.action === 'delete', ok: r.action === 'create', o: r.action === 'login' }">{{ r.action }}</span></td>
          <td class="sm">{{ r.entity }}</td>
          <td class="sm mu"><code dir="ltr" style="font-size: 12px">{{ Object.keys(r.meta || {}).length ? JSON.stringify(r.meta) : "" }}</code></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
