<script setup lang="ts">
import type { Inquiry } from "#shared/types";
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.inquiries" });
const { t, tv, fmtDate, lang } = useAdminI18n();
const api = useAdminApi();
const toast = useToast();
const { user } = useUserSession();
const newCount = useState<number>("adm-new");
const status = ref<"new" | "contacted" | "closed" | "spam" | "all">("new");
const page = ref(1);
const { data, pending, refresh } = await useAsyncData("adm-inq", () => api<{ items: Inquiry[]; total: number }>("/api/admin/inquiries", { query: { status: status.value, page: page.value } }), { server: false, watch: [status, page] });
watch(status, () => (page.value = 1));
async function setStatus(i: Inquiry, s: Inquiry["status"]) {
  const prev = i.status;
  await api(`/api/admin/inquiries/${i.id}`, { method: "PATCH", body: { status: s } });
  if (prev === "new" && s !== "new") newCount.value = Math.max(0, (newCount.value || 0) - 1);
  toast.push(t("inq.marked", { s: tv("st", s) }));
  refresh();
}
async function note(i: Inquiry) {
  const n = prompt(t("inq.notePrompt"), i.admin_note || "");
  if (n === null) return;
  await api(`/api/admin/inquiries/${i.id}`, { method: "PATCH", body: { admin_note: n } });
  i.admin_note = n;
  toast.push(t("inq.noteSaved"));
}
async function del(i: Inquiry) { if (!confirm(t("inq.confirmDelete"))) return; await api(`/api/admin/inquiries/${i.id}`, { method: "DELETE" }); refresh(); }
const wa = (p: string) => p.replace(/[^\d]/g, "").replace(/^0/, "20");
</script>

<template>
  <div>
    <div class="tabs" role="tablist">
      <button v-for="s in ['new', 'contacted', 'closed', 'spam', 'all']" :key="s" type="button" role="tab" class="chip" :aria-selected="status === s" :class="{ on: status === s }" @click="status = s as any">{{ tv("st", s) }}</button>
      <span class="mu sm" style="margin-inline-start: auto; align-self: center">{{ t("inq.total", { n: data?.total || 0 }) }}</span>
    </div>
    <div v-if="pending && !data" class="sk" style="height: 200px; border-radius: 24px" />
    <p v-else-if="!data?.items.length" class="empty">{{ t("c.nothing") }}</p>
    <TransitionGroup v-else tag="div" name="list" class="inq">
      <article v-for="i in data.items" :key="i.id" class="inq-c">
        <header>
          <span class="pill" :class="{ o: i.status === 'new', ok: i.status === 'closed', err: i.status === 'spam' }">{{ tv("st", i.status) }}</span>
          <span class="pill">{{ tv("kind", i.kind) }}{{ i.method ? ` · ${tv("m", i.method)}` : "" }}</span>
          <span class="pill">{{ i.locale.toUpperCase() }}</span>
          <time :datetime="i.created_at">{{ fmtDate(i.created_at) }}</time>
        </header>
        <dl>
          <template v-if="i.branch"><dt>{{ t("inq.branch") }}</dt><dd>{{ (lang === "ar" && (i.branch as any).name_ar) || i.branch.name_en }}</dd></template>
          <template v-if="i.product"><dt>{{ t("inq.product") }}</dt><dd><a :href="`/products/${i.product.slug}`" target="_blank" rel="noopener">{{ (lang === "ar" && (i.product as any).name_ar) || i.product.name_en }}</a></dd></template>
          <template v-if="i.name"><dt>{{ t("inq.name") }}</dt><dd>{{ i.name }}</dd></template>
          <template v-if="i.phone"><dt>{{ t("inq.phone") }}</dt><dd><bdi dir="ltr">{{ i.phone }}</bdi></dd></template>
          <template v-for="(v, k) in i.details" :key="k"><dt>{{ tv("d", String(k)) }}</dt><dd>{{ v }}</dd></template>
          <template v-if="i.admin_note"><dt>{{ t("inq.note") }}</dt><dd><em>{{ i.admin_note }}</em></dd></template>
        </dl>
        <div class="row">
          <a v-if="i.phone" class="btn btn-wa btn-sm" :href="`https://wa.me/${wa(i.phone)}`" target="_blank" rel="noopener noreferrer"><AppIcon name="wa" /><span>{{ t("inq.reply") }}</span></a>
          <button v-if="i.status !== 'contacted'" type="button" class="btn btn-o btn-sm" @click="setStatus(i, 'contacted')">{{ t("inq.markContacted") }}</button>
          <button v-if="i.status !== 'closed'" type="button" class="btn btn-o btn-sm" @click="setStatus(i, 'closed')">{{ t("inq.markClosed") }}</button>
          <button v-if="i.status !== 'spam'" type="button" class="btn btn-o btn-sm" @click="setStatus(i, 'spam')">{{ t("inq.markSpam") }}</button>
          <button type="button" class="btn btn-o btn-sm" @click="note(i)"><AppIcon name="edit" /><span>{{ t("inq.noteBtn") }}</span></button>
          <button v-if="user?.role === 'owner'" type="button" class="ib" :aria-label="t('c.delete')" @click="del(i)"><AppIcon name="trash" /></button>
        </div>
      </article>
    </TransitionGroup>
    <div v-if="(data?.total || 0) > 30" class="pager">
      <button type="button" class="ib" :disabled="page <= 1" :aria-label="t('c.prev')" @click="page--"><AppIcon name="back" class="flip" /></button>
      <button type="button" class="ib" :disabled="page * 30 >= (data?.total || 0)" :aria-label="t('c.next')" @click="page++"><AppIcon name="next" class="flip" /></button>
    </div>
  </div>
</template>
