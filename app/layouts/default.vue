<script setup lang="ts">
const { data: site } = await useSite();
const { tx } = useLoc();
const { t } = useI18n();
const showTop = ref(false);
const onScroll = () => (showTop.value = scrollY > 900);
onMounted(() => addEventListener("scroll", onScroll, { passive: true }));
onBeforeUnmount(() => removeEventListener("scroll", onScroll));
const toTop = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
const wizard = useWizard();
const ann = computed(() => tx(site.value?.settings, "announcement"));

const focusMain = (e: Event) => {
  e.preventDefault();
  const m = document.getElementById("main");
  if (m) { m.tabIndex = -1; m.focus(); }
};
</script>

<template>
  <div>
    <a class="skip" href="#main" @click="focusMain">{{ t("nav.skip") }}</a>
    <div v-if="ann" class="ann">{{ ann }}</div>
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
    <TabBar />
    <button type="button" class="fab" :aria-label="t('common.ask')" @click="wizard.general()"><AppIcon name="wa" /></button>
    <Transition name="fade">
      <button v-if="showTop" type="button" class="totop" :aria-label="t('nav.top')" @click="toTop"><AppIcon name="up" /></button>
    </Transition>
    <ClientOnly><WaWizard /></ClientOnly>
    <ToastHost />
    <ClientOnly><InstallPrompt /></ClientOnly>
  </div>
</template>
