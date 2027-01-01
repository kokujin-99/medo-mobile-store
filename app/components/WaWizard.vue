<script setup lang="ts">
/**
 * WhatsApp request wizard. Builds a prefilled message the visitor reviews and sends themselves,
 * and stores a copy as a lead (POST /api/inquiries) when they continue.
 */
const { t, tm, rt, locale } = useI18n();
const { tx } = useLoc();
const img = useImg();
const { data: site } = useSite();
const wizard = useWizard();
const toast = useToast();
const config = useRuntimeConfig();
const localePath = useLocalePath();

type Step = "me" | "br" | "dt" | "dv" | "rv";
const dlg = ref<HTMLDialogElement>();
const step = ref<Step>("br");
const hist = ref<Step[]>([]);
const method = ref("");
const branchId = ref("");
const ret = ref<Step | "">("");
const f = reactive<Record<string, string>>({});
const errs = reactive<Record<string, string>>({});
const honey = ref("");

const branches = computed(() => (site.value?.branches || []).filter((b) => /^\d{11,15}$/.test(b.phone)));
const branch = computed(() => branches.value.find((b) => b.slug === branchId.value));
const req = computed(() => wizard.req.value);
const kind = computed(() => req.value?.kind || "g");
const product = computed(() => req.value?.product || null);

const all = computed<Step[]>(() =>
  kind.value === "g" ? ["br", "rv"] : kind.value === "p" ? ["me", "br", ...(method.value === "delivery" ? (["dt"] as Step[]) : []), "rv"] : ["me", "dv", "br", "rv"],
);
const seq = computed(() => (branchId.value && branch.value ? all.value.filter((s) => s !== "br") : all.value));
const progress = computed(() => Math.round(((all.value.indexOf(step.value) + 1) / all.value.length) * 100));

function go(s: Step) { hist.value.push(step.value); step.value = s; focusTitle(); }
function next() { const a = seq.value; go(a[a.indexOf(step.value) + 1] || "rv"); }
function back() { if (hist.value.length) { step.value = hist.value.pop()!; focusTitle(); } else close(); }
function focusTitle() { nextTick(() => document.getElementById("wzt")?.focus()); }

function pickMethod(v: string) { method.value = v; next(); }
function pickBranch(slug: string) {
  if (!branches.value.some((b) => b.slug === slug)) return;
  const a = all.value;
  const n = (ret.value || a[a.indexOf("br") + 1]) as Step;
  ret.value = "";
  branchId.value = slug;
  try { localStorage.setItem("medo:branch", slug); } catch { /* ignore */ }
  go(n);
}
function changeBranch() { ret.value = "rv"; go("br"); }

const PHONE_RE = /^\+?[\d\s-]{8,15}$/;
const cv = (k: string) => waClean(f[k]);
function validate(keys: string[]) {
  let ok = true;
  for (const k of Object.keys(errs)) delete errs[k];
  for (const k of new Set([...keys, "p"])) {
    const v = cv(k);
    const bad = (keys.includes(k) && !v) || (k === "p" && v && !PHONE_RE.test(v));
    if (bad) {
      errs[k] = t(k === "p" && v ? "wizard.badPhone" : "wizard.required");
      if (ok) nextTick(() => document.getElementById(`w-${k}`)?.focus());
      ok = false;
    }
  }
  return ok;
}
function submitStep() {
  const keys = step.value === "dt" ? ["a"] : ["ty", "bd", "m", "is", ...(method.value === "pickup" ? ["a", "p"] : [])];
  if (validate(keys)) next();
}

const pname = computed(() => tx(product.value, "name"));
const plink = computed(() => (product.value ? `${config.public.siteUrl}${localePath(`/products/${product.value.slug}`)}` : ""));
const message = computed(() => {
  const b = branch.value;
  if (!b) return "";
  const bn = tx(b, "name");
  const ln = (k: string, v: string) => (v ? `\n${t(`wizard.${k}`)}: ${v}` : "");
  const bl = `\n${t("wizard.lBranch")}: ${bn}`;
  if (kind.value === "g") return (waClean(req.value?.message) || t("wizard.general")) + bl;
  if (kind.value === "p") {
    const k = { ask: "mAsk", visit: "mVisit", delivery: "mDelivery" }[method.value] || "mAsk";
    let m = t(`wizard.${k}`, { product: pname.value, branch: bn, area: cv("a") }) + ln("lRef", plink.value);
    if (method.value === "delivery") m += ln("lAddress", cv("ad")) + ln("lName", cv("n")) + ln("lPhone", cv("p")) + ln("lNotes", cv("nt"));
    return m + bl;
  }
  const pk = method.value === "pickup";
  const lines = [
    ["lDevice", [cv("ty"), cv("bd"), cv("m")].filter(Boolean).join(" ")],
    ["lIssue", cv("is")],
    ["lNotes", cv("nt")],
    ...(pk ? [["lArea", cv("a")], ["lAddress", cv("ad")], ["lPhone", cv("p")], ["lTime", cv("tm")]] : []),
  ].filter((x) => x[1]).map(([k, v]) => `${t(`wizard.${k}`)}: ${v}`).join("\n");
  return (pk ? t("wizard.mPickup") : t("wizard.mStore", { branch: bn })) + "\n" + lines + bl + "\n" + t(pk ? "wizard.mPickup2" : "wizard.mStore2");
});
const summary = computed(() => {
  const r: [string, string][] = [["lBranch", tx(branch.value, "name")]];
  const ml: Record<string, string> = { ask: "oAsk", visit: "oVisit", delivery: "oDelivery", store: "oStore", pickup: "oPickup" };
  if (method.value) r.push(["method", t(`wizard.${ml[method.value]}`)]);
  if (product.value) r.push(["product", pname.value]);
  if (kind.value === "r") r.push(["lDevice", [cv("ty"), cv("bd"), cv("m")].filter(Boolean).join(" ")]);
  const lb: Record<string, string> = { a: "lArea", ad: "lAddress", n: "lName", p: "lPhone", tm: "lTime", is: "lIssue", nt: "lNotes" };
  for (const k in lb) if (cv(k)) r.push([lb[k]!, cv(k)]);
  return r;
});

const titles = computed(() => ({
  me: kind.value === "p" ? t("wizard.howContinue") : t("wizard.howRepair"),
  br: kind.value === "g" ? t("wizard.contactBranch") : t("wizard.chooseBranch"),
  dt: t("wizard.delivery"),
  dv: t("wizard.device"),
  rv: t("wizard.review"),
}));
const methods = computed(() =>
  kind.value === "p"
    ? [["ask", "oAsk", "wa"], ["visit", "oVisit", "store"], ["delivery", "oDelivery", "bag"]]
    : [["store", "oStore", "store"], ["pickup", "oPickup", "swap"]],
);
const list = (k: string) => (tm(k) as unknown[]).map((x) => rt(x as never));

let saved = false;
function onContinue() {
  if (saved || !branch.value) return;
  saved = true;
  const d: Record<string, string> = {};
  const map: Record<string, string> = { a: "area", ad: "address", nt: "notes", ty: "device", bd: "brand", m: "model", is: "issue", tm: "time" };
  for (const k in map) if (cv(k)) d[map[k]!] = cv(k);
  $fetch("/api/inquiries", {
    method: "POST",
    body: {
      kind: kind.value === "p" ? "product" : kind.value === "r" ? "repair" : "general",
      method: method.value || null,
      branch: branch.value.slug,
      product: product.value?.slug || null,
      name: cv("n"),
      phone: cv("p"),
      details: d,
      locale: locale.value,
      website: honey.value || undefined,
    },
  }).catch(() => {});
}
async function copyMsg() {
  try { await navigator.clipboard.writeText(message.value); toast.push(t("common.copied")); } catch { /* ignore */ }
}

function close() { dlg.value?.close(); }
function onClose() { wizard.close(); }

watch(req, (r) => {
  if (!r) return;
  saved = false;
  honey.value = "";
  for (const k of Object.keys(f)) delete f[k];
  for (const k of Object.keys(errs)) delete errs[k];
  hist.value = [];
  ret.value = "";
  method.value = r.kind === "r" && r.method ? r.method : "";
  let remembered = "";
  try { remembered = localStorage.getItem("medo:branch") || ""; } catch { /* ignore */ }
  branchId.value = branches.value.some((b) => b.slug === remembered) ? remembered : branches.value.length === 1 ? branches.value[0]!.slug : "";
  step.value = r.kind === "g" ? (branchId.value ? "rv" : "br") : r.kind === "r" && method.value ? "dv" : "me";
  nextTick(() => { if (dlg.value && !dlg.value.open) dlg.value.showModal(); focusTitle(); });
});
</script>

<template>
  <dialog ref="dlg" class="wz" aria-labelledby="wzt" @close="onClose" @click.self="close">
    <template v-if="req">
      <div class="wh">
        <button v-if="hist.length" type="button" class="ib" :aria-label="t('wizard.back')" @click="back"><AppIcon name="back" class="flip" /></button>
        <h2 id="wzt" tabindex="-1">{{ titles[step] }}</h2>
        <button type="button" class="ib" :aria-label="t('wizard.close')" @click="close"><AppIcon name="x" /></button>
      </div>
      <div class="wprog" aria-hidden="true"><i :style="{ width: progress + '%' }" /></div>
      <div :key="step" class="stp stp-anim">
        <div v-if="product && step !== 'rv'" class="wp">
          <img v-if="product.images[0]" :src="img(product.images[0].path)" alt="" width="56" height="56" />
          <p>{{ pname }}</p>
        </div>

        <template v-if="step === 'me'">
          <button v-for="[v, k, ic] in methods" :key="v" type="button" class="opt" @click="pickMethod(v!)">
            <AppIcon :name="ic!" /><span><b>{{ t(`wizard.${k}`) }}</b><small>{{ t(`wizard.${k}D`) }}</small></span><AppIcon name="next" class="flip" />
          </button>
        </template>

        <template v-else-if="step === 'br'">
          <button v-for="b in branches" :key="b.id" type="button" class="opt" :aria-pressed="branchId === b.slug" @click="pickBranch(b.slug)">
            <AppIcon name="pin" /><span><b>{{ tx(b, "name") }}</b><small>{{ tx(b, "address") || tx(site?.settings, "city") }}</small></span><AppIcon name="next" class="flip" />
          </button>
        </template>

        <form v-else-if="step === 'dt' || step === 'dv'" novalidate @submit.prevent="submitStep">
          <template v-if="step === 'dt'">
            <WizField id="a" v-model="f.a" :label="t('wizard.area')" required :error="errs.a" />
            <WizField id="ad" v-model="f.ad" :label="t('wizard.address')" />
            <WizField id="n" v-model="f.n" :label="t('wizard.name')" autocomplete="name" />
            <WizField id="p" v-model="f.p" :label="t('wizard.phone')" type="tel" :error="errs.p" autocomplete="tel" />
            <WizField id="nt" v-model="f.nt" :label="t('wizard.notes')" textarea />
          </template>
          <template v-else>
            <WizField id="ty" v-model="f.ty" :label="t('wizard.deviceType')" :options="list('wizard.deviceTypes')" required :error="errs.ty" />
            <WizField id="bd" v-model="f.bd" :label="t('wizard.deviceBrand')" required :error="errs.bd" />
            <WizField id="m" v-model="f.m" :label="t('wizard.deviceModel')" required :error="errs.m" />
            <WizField id="is" v-model="f.is" :label="t('wizard.issue')" :options="list('wizard.issues')" required :error="errs.is" />
            <WizField id="nt" v-model="f.nt" :label="t('wizard.notes')" textarea />
            <template v-if="method === 'pickup'">
              <WizField id="a" v-model="f.a" :label="t('wizard.area')" required :error="errs.a" />
              <WizField id="ad" v-model="f.ad" :label="t('wizard.address')" />
              <WizField id="p" v-model="f.p" :label="t('wizard.phoneReq')" type="tel" required :error="errs.p" autocomplete="tel" />
              <WizField id="tm" v-model="f.tm" :label="t('wizard.pickupTime')" />
            </template>
            <p class="note">{{ t("repair.privacy") }}</p>
          </template>
          <div class="sr" aria-hidden="true"><label for="w-website">Website</label><input id="w-website" v-model="honey" tabindex="-1" autocomplete="off" /></div>
          <button type="submit" class="btn btn-lg wfull">{{ t("wizard.next") }}</button>
        </form>

        <template v-else-if="branch">
          <dl class="sumry">
            <div v-for="[k, v] in summary" :key="k">
              <dt>{{ t(`wizard.${k}`) }}</dt>
              <dd>{{ v }}<button v-if="k === 'lBranch' && branches.length > 1" type="button" class="lnk" @click="changeBranch">{{ t("wizard.change") }}</button></dd>
            </div>
          </dl>
          <p class="mu sm">{{ t("wizard.preview") }}</p>
          <pre class="pv">{{ message }}</pre>
          <p class="note">{{ t("wizard.notice") }}</p>
          <div class="row">
            <button v-if="hist.length" type="button" class="btn btn-o" @click="back">{{ t("wizard.edit") }}</button>
            <button type="button" class="ib" :aria-label="t('common.copied')" @click="copyMsg"><AppIcon name="copy" /></button>
            <a class="btn btn-wa btn-lg" style="flex: 1" :href="waLink(branch.phone, message)" target="_blank" rel="noopener noreferrer" @click="onContinue"><AppIcon name="wa" /><span>{{ t("wizard.go") }}</span></a>
          </div>
          <p class="mu sm" style="margin-top: 12px">{{ t("wizard.fallback") }} <bdi dir="ltr">+{{ branch.phone }}</bdi> · {{ t("wizard.stored") }}</p>
        </template>
      </div>
    </template>
  </dialog>
</template>
