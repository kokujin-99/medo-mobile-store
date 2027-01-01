<script setup lang="ts">
/** Install card: native prompt on Chromium/Android, Share → "Add to Home Screen" hint on iOS Safari. */
const { locale } = useI18n();
const deferred = useState<any>("pwa-prompt", () => null);
const installed = useState("pwa-installed", () => false);
const dismissed = ref(true);
const ios = ref(false);
const KEY = "medo:install-dismissed";
onMounted(() => {
  try { dismissed.value = Number(localStorage.getItem(KEY) || 0) > Date.now() - 14 * 864e5; } catch { dismissed.value = false; }
  ios.value = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
});
const show = computed(() => !installed.value && !dismissed.value && (deferred.value || ios.value));
const ar = computed(() => locale.value === "ar");
async function install() {
  const d = deferred.value;
  if (!d) return;
  await d.prompt();
  await d.userChoice.catch(() => null);
  deferred.value = null;
}
function dismiss() {
  dismissed.value = true;
  try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
}
</script>

<template>
  <Transition name="toast">
    <aside v-if="show" class="install" role="dialog" :aria-label="ar ? 'تثبيت التطبيق' : 'Install app'">
      <img src="/icons/icon-192.png" alt="" width="48" height="48" />
      <div>
        <b>{{ ar ? "ثبّت تطبيق MeDo" : "Install the MeDo app" }}</b>
        <p v-if="deferred">{{ ar ? "وصول أسرع وتصفح بدون إنترنت للصفحات المحفوظة." : "Faster access and offline browsing of pages you’ve seen." }}</p>
        <p v-else>{{ ar ? "اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»." : "Tap Share, then “Add to Home Screen”." }}</p>
      </div>
      <button v-if="deferred" type="button" class="btn btn-sm" @click="install">{{ ar ? "تثبيت" : "Install" }}</button>
      <button type="button" class="ib" :aria-label="ar ? 'إغلاق' : 'Dismiss'" @click="dismiss"><AppIcon name="x" /></button>
    </aside>
  </Transition>
</template>
