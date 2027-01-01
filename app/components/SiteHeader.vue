<script setup lang="ts">
const { t, locale } = useI18n();
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();
const route = useRoute();
const { pref, set } = useTheme();
const { saved } = useFavorites();
const wizard = useWizard();
const scrolled = ref(false);
const onScroll = () => (scrolled.value = scrollY > 8);
onMounted(() => { onScroll(); addEventListener("scroll", onScroll, { passive: true }); });
onBeforeUnmount(() => removeEventListener("scroll", onScroll));

const nav = computed(() => [
  { to: localePath("/"), label: t("nav.home"), exact: true },
  { to: localePath("/products"), label: t("nav.products") },
  { to: localePath("/repair"), label: t("nav.repair") },
  { to: localePath("/about"), label: t("nav.about") },
  { to: localePath("/contact"), label: t("nav.contact") },
]);
const active = (to: string, exact?: boolean) => (exact ? route.path === to : route.path.startsWith(to) || (to.endsWith("/products") && route.path.includes("/category/")));
const nextTheme = computed<ThemePref>(() => (pref.value === "system" ? "light" : pref.value === "light" ? "dark" : "system"));
const themeIcon = computed(() => (pref.value === "light" ? "sun" : pref.value === "dark" ? "moon" : "auto"));
const themeLabel = computed(() => `${t("nav.theme")}: ${t(pref.value === "light" ? "nav.themeLight" : pref.value === "dark" ? "nav.themeDark" : "nav.themeSystem")}`);
</script>

<template>
  <header class="hdr" :class="{ scrolled }">
    <div class="w hd">
      <NuxtLink class="brand" :to="localePath('/')">
        <img src="/img/logo.webp" width="42" height="42" alt="MeDo Mobile Store" />
        <span><b>MeDo</b> Mobile Store</span>
      </NuxtLink>
      <nav class="nav" :aria-label="t('nav.menu')">
        <NuxtLink v-for="n in nav" :key="n.to" :to="n.to" :class="{ on: active(n.to, n.exact) }" :aria-current="active(n.to, n.exact) ? 'page' : undefined">{{ n.label }}</NuxtLink>
      </nav>
      <div class="hd-end">
        <NuxtLink class="ib fav-link" :to="localePath('/saved')" :aria-label="t('nav.favorites')">
          <AppIcon name="heart" />
          <ClientOnly><span v-if="saved.length" :key="saved.length" class="badge">{{ saved.length }}</span></ClientOnly>
        </NuxtLink>
        <button type="button" class="ib" :aria-label="themeLabel" :title="themeLabel" @click="set(nextTheme)"><AppIcon :name="themeIcon" /></button>
        <div class="seg" role="group" :aria-label="t('nav.language')">
          <NuxtLink :to="switchLocalePath('en')" :class="{ on: locale === 'en' }" hreflang="en" lang="en" :aria-current="locale === 'en' ? 'true' : undefined">EN</NuxtLink>
          <NuxtLink :to="switchLocalePath('ar')" :class="{ on: locale === 'ar' }" hreflang="ar" lang="ar" :aria-current="locale === 'ar' ? 'true' : undefined">ع</NuxtLink>
        </div>
        <button type="button" class="btn btn-wa hwa" @click="wizard.general()"><AppIcon name="wa" /><span>{{ t("common.whatsapp") }}</span></button>
      </div>
    </div>
  </header>
</template>
