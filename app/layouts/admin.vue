<script setup lang="ts">
import "~/assets/css/admin.css";
const { user, clear } = useUserSession();
const { t, tv, toggle, lang } = useAdminI18n();
const route = useRoute();
const open = ref(false);
watch(() => route.fullPath, () => (open.value = false));
const { pref, set } = useTheme();
const newCount = useState<number>("adm-new", () => 0);
const nav = computed(() => [
  { to: "/admin", icon: "chart", label: t("nav.dashboard"), exact: true },
  { to: "/admin/products", icon: "bag", label: t("nav.products") },
  { to: "/admin/inquiries", icon: "inbox", label: t("nav.inquiries"), count: newCount.value },
  { to: "/admin/categories", icon: "grid", label: t("nav.categories") },
  { to: "/admin/branches", icon: "store", label: t("nav.branches") },
  ...(user.value?.role === "owner"
    ? [
        { to: "/admin/settings", icon: "settings", label: t("nav.settings") },
        { to: "/admin/homepage", icon: "grid", label: "Homepage" },
        { to: "/admin/users", icon: "users", label: t("nav.admins") },
        { to: "/admin/audit", icon: "shield", label: t("nav.audit") },
      ]
    : []),
]);
const isOn = (to: string, exact?: boolean) => (exact ? route.path === to : route.path.startsWith(to));
async function logout() {
  await $fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
  await clear();
  await navigateTo("/admin/login");
}
const title = computed(() => {
  const k = route.meta.titleKey as AdminKey | undefined;
  if (k === "title.editProduct" && route.params.id === "new") return t("title.newProduct");
  return k ? t(k) : t("brand");
});
useHead({ title });
</script>

<template>
  <div class="adm">
    <aside class="side" :class="{ open }" :aria-label="t('brand')">
      <NuxtLink class="brand" to="/admin"><img src="/img/logo.webp" width="38" height="38" alt="" /><span><b>MeDo</b> {{ t("brand") }}</span></NuxtLink>
      <NuxtLink v-for="n in nav" :key="n.to" :to="n.to" :class="{ on: isOn(n.to, n.exact) }">
        <AppIcon :name="n.icon" /><span>{{ n.label }}</span><span v-if="n.count" class="cnt">{{ n.count }}</span>
      </NuxtLink>
      <div class="grow" />
      <a href="/" target="_blank" rel="noopener"><AppIcon name="ext" /><span>{{ t("nav.viewStore") }}</span></a>
      <button type="button" class="sl" :lang="lang === 'ar' ? 'en' : 'ar'" @click="toggle"><AppIcon name="refresh" /><span>{{ t("nav.language") }}</span></button>
      <button type="button" class="sl" @click="set(pref === 'dark' ? 'light' : 'dark')"><AppIcon :name="pref === 'dark' ? 'sun' : 'moon'" /><span>{{ t("nav.theme") }}</span></button>
      <div class="who"><b>{{ user?.role ? tv("role", user.role) : "" }}</b>{{ user?.email }}</div>
      <NuxtLink to="/admin/account" :class="{ on: isOn('/admin/account') }"><AppIcon name="shield" /><span>{{ t("nav.account") }}</span></NuxtLink>
      <button type="button" class="sl" @click="logout"><AppIcon name="logout" class="flip" /><span>{{ t("nav.signOut") }}</span></button>
    </aside>
    <Transition name="fade"><div v-if="open" class="scrim" @click="open = false" /></Transition>
    <div>
      <header class="adm-top">
        <button type="button" class="ib adm-burger" :aria-label="t('nav.menu')" :aria-expanded="open" @click="open = !open"><AppIcon name="menu" /></button>
        <h1>{{ title }}</h1>
        <slot name="actions" />
      </header>
      <div class="adm-main"><slot /></div>
    </div>
    <ToastHost />
  </div>
</template>
