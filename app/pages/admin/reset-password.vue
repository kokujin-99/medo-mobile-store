<script setup lang="ts">
import { createClient } from "@supabase/supabase-js";
definePageMeta({ layout: false, middleware: [], i18n: false });
useSeoMeta({ title: "Choose a new password", robots: "noindex, nofollow" });
const config = useRuntimeConfig();
const route = useRoute();
const supabase = createClient(config.public.supabaseUrl, config.public.supabaseAnonKey, {
  auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
const password = ref("");
const confirmPassword = ref("");
const busy = ref(true);
const ready = ref(false);
const done = ref(false);
const errorMessage = ref("");
onMounted(async () => {
  try {
    const code = typeof route.query.code === "string" ? route.query.code : "";
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw error;
    }
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    ready.value = !!data.session;
    if (!ready.value) errorMessage.value = "This reset link is invalid or has expired. Request a new one.";
  } catch (error: any) {
    errorMessage.value = error?.message || "This reset link is invalid or has expired. Request a new one.";
  } finally {
    busy.value = false;
  }
});
async function updatePassword() {
  errorMessage.value = "";
  if (password.value.length < 12) {
    errorMessage.value = "Use at least 12 characters for your new password.";
    return;
  }
  if (password.value !== confirmPassword.value) {
    errorMessage.value = "The passwords do not match.";
    return;
  }
  busy.value = true;
  try {
    const { error } = await supabase.auth.updateUser({ password: password.value });
    if (error) throw error;
    await supabase.auth.signOut();
    done.value = true;
    ready.value = false;
  } catch (error: any) {
    errorMessage.value = error?.message || "Could not update the password. Please request a new reset link.";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="login">
    <form novalidate @submit.prevent="updatePassword">
      <div class="brand" style="margin: 0 0 22px"><img src="/img/logo.webp" width="42" height="42" alt="" /><span><b style="color: var(--orange-ink)">MeDo</b> Admin</span></div>
      <h1>Choose a new password</h1>
      <p class="mu sm">Set a new password for the MeDo owner account.</p>
      <p v-if="busy && !ready && !done" class="mu sm">Checking your secure reset link…</p>
      <template v-else-if="ready">
        <label for="new-password">New password</label>
        <input id="new-password" v-model="password" type="password" dir="ltr" autocomplete="new-password" minlength="12" maxlength="200" required />
        <label for="confirm-password">Confirm new password</label>
        <input id="confirm-password" v-model="confirmPassword" type="password" dir="ltr" autocomplete="new-password" minlength="12" maxlength="200" required />
        <p v-if="errorMessage" class="err-box" role="alert">{{ errorMessage }}</p>
        <button class="btn btn-lg btn-dark" type="submit" :disabled="busy || password.length < 12 || !confirmPassword">
          {{ busy ? "Saving…" : "Update password" }}
        </button>
      </template>
      <p v-else-if="done" class="sm" role="status">Your password has been updated. You can now sign in with the new password.</p>
      <p v-else-if="errorMessage" class="err-box" role="alert">{{ errorMessage }}</p>
      <p style="margin-top: 18px"><NuxtLink to="/admin/login" class="sm" style="color: var(--orange-ink); text-decoration: underline">Back to admin login</NuxtLink></p>
      <p v-if="!ready && !done && !busy" class="sm"><NuxtLink to="/admin/forgot-password" style="color: var(--orange-ink); text-decoration: underline">Request another reset link</NuxtLink></p>
    </form>
  </main>
</template>
