<script setup lang="ts">
import "~/assets/css/admin.css";
definePageMeta({ layout: false, middleware: "admin", i18n: false });
const { t, server, toggle, lang } = useAdminI18n();
useSeoMeta({ title: () => t("title.signIn"), robots: "noindex, nofollow" });
const { fetch } = useUserSession();
const email = ref("");
const password = ref("");
const err = ref("");
const busy = ref(false);
async function submit() {
  err.value = "";
  busy.value = true;
  try {
    await $fetch("/api/admin/login", { method: "POST", body: { email: email.value.trim(), password: password.value } });
    await fetch();
    await navigateTo("/admin");
  } catch (e: any) {
    err.value = e?.statusCode === 429 ? t("login.tooMany") : e?.data?.statusMessage ? server(e.data.statusMessage) : t("login.failed");
    password.value = "";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="login">
    <form novalidate @submit.prevent="submit">
      <div class="row" style="justify-content: space-between; margin-bottom: 18px">
        <div class="brand" style="margin: 0"><img src="/img/logo.webp" width="42" height="42" alt="" /><span><b style="color: var(--orange-ink)">MeDo</b> {{ t("brand") }}</span></div>
        <button type="button" class="btn btn-o btn-sm" :lang="lang === 'ar' ? 'en' : 'ar'" @click="toggle">{{ t("nav.language") }}</button>
      </div>
      <h1>{{ t("login.title") }}</h1>
      <p class="mu sm">{{ t("login.sub") }}</p>
      <label for="em">{{ t("login.email") }}</label>
      <input id="em" v-model="email" type="email" dir="ltr" autocomplete="username" required maxlength="254" />
      <label for="pw">{{ t("login.password") }}</label>
      <input id="pw" v-model="password" type="password" dir="ltr" autocomplete="current-password" required minlength="8" maxlength="200" />
      <p v-if="err" class="err-box" role="alert">{{ err }}</p>
      <p style="text-align: end; margin: 10px 0 16px"><NuxtLink to="/admin/forgot-password" class="sm" style="color: var(--orange-ink); text-decoration: underline">Forgot password?</NuxtLink></p>
      <button class="btn btn-lg btn-dark" type="submit" :disabled="busy || !email || password.length < 8">{{ busy ? t("login.busy") : t("login.submit") }}</button>
    </form>
    <ToastHost />
  </main>
</template>
