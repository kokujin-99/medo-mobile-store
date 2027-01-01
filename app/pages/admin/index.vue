<script setup lang="ts">
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.dashboard" });
const api = useAdminApi();
const { t, tv, fmtDate, lang } = useAdminI18n();
const newCount = useState<number>("adm-new");
const { data: s, status } = await useAsyncData("adm-stats", () => api<any>("/api/admin/stats"), { server: false });
watch(s, (v) => { if (v) newCount.value = v.newInquiries || 0; }, { immediate: true });
const max = computed(() => Math.max(1, ...(s.value?.daily || []).map((d: any) => d.count)));
</script>

<template>
  <div>
    <div v-if="status === 'pending'" class="kpis"><div v-for="i in 4" :key="i" class="kpi sk" style="height: 96px" /></div>
    <template v-else-if="s">
      <div class="kpis">
        <NuxtLink to="/admin/inquiries" class="kpi hot" style="text-decoration: none"><b>{{ s.newInquiries }}</b><span>{{ t("dash.newInq") }}</span></NuxtLink>
        <div class="kpi"><b>{{ s.products }}</b><span>{{ t("dash.products", { n: s.published }) }}</span></div>
        <div class="kpi"><b>{{ s.featured }}</b><span>{{ t("dash.featured") }}</span></div>
        <NuxtLink to="/admin/products?status=noprice" class="kpi" style="text-decoration: none"><b>{{ s.noPrice }}</b><span>{{ t("dash.noPrice") }}</span></NuxtLink>
      </div>
      <div class="panels">
        <section class="panel">
          <h2><AppIcon name="chart" />{{ t("dash.chart") }}</h2>
          <div class="bars" dir="ltr">
            <div v-for="(d, i) in s.daily" :key="d.day" :title="`${d.day}: ${d.count}`">
              <span>{{ d.count || "" }}</span><i :style="{ height: (d.count / max) * 100 + '%', animationDelay: Number(i) * 30 + 'ms' }" /><span>{{ d.day.slice(8) }}</span>
            </div>
          </div>
        </section>
        <section class="panel">
          <h2><AppIcon name="eye" />{{ t("dash.top") }}</h2>
          <table class="tbl"><tbody>
            <tr v-for="p in s.top" :key="p.id"><td class="nm"><NuxtLink :to="`/admin/products/${p.id}`">{{ p.name_en }}</NuxtLink></td><td style="text-align: end">{{ p.views }}</td></tr>
          </tbody></table>
        </section>
        <section class="panel">
          <h2><AppIcon name="inbox" />{{ t("dash.latest") }}</h2>
          <p v-if="!s.recent.length" class="mu">{{ t("dash.noInq") }}</p>
          <table v-else class="tbl"><tbody>
            <tr v-for="r in s.recent" :key="r.id">
              <td><span class="pill" :class="{ o: r.status === 'new' }">{{ tv("st", r.status) }}</span></td>
              <td class="nm">{{ tv("kind", r.kind) }}<small>{{ (lang === "ar" && r.product?.name_ar) || r.product?.name_en || (r.method ? tv("m", r.method) : "") }}</small></td>
              <td class="mu sm" style="text-align: end">{{ fmtDate(r.created_at) }}</td>
            </tr>
          </tbody></table>
        </section>
        <section class="panel">
          <h2><AppIcon name="refresh" />{{ t("dash.keepalive") }}</h2>
          <p class="sm">{{ t("dash.lastPing") }}: <b>{{ s.keepalive?.pings ? fmtDate(s.keepalive.pinged_at) : t("c.never") }}</b></p>
          <p class="sm mu">{{ t("dash.pings", { n: s.keepalive?.pings || 0 }) }} {{ t("dash.kaNote") }}</p>
        </section>
      </div>
    </template>
  </div>
</template>
