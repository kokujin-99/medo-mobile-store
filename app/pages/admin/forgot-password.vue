<script setup lang="ts">
import { createClient } from "@supabase/supabase-js";
definePageMeta({ layout: false, middleware: [], i18n: false });
useSeoMeta({ title: "Reset admin password", robots: "noindex, nofollow" });
const config = useRuntimeConfig();
const supabase = createClient(config.public.supabaseUrl, config.public.supabaseAnonKey, {
  auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
const email = ref("");
const busy = ref(false);
const sent = ref(false);
const errorMessage = ref("");
async function send() {
  busy.value = true;
  errorMessage.value = "";
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email.value.trim(), {
      redirectTo: `${config.public.siteUrl}/admin/reset-password`,
    });
    if (error) throw error;
    sent.value = true;
  } catch (error: any) {
    errorMessage.value = error?.message || "Could not send the reset email. Please try again.";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="login">
    <form novalidate @submit.prevent="send">
      <div class="brand" style="margin: 0 0 22px"><img src="/img/logo.webp" width="42" height="42" alt="" /><span><b style="color: var(--orange-ink)">MeDo</b> Admin</span></div>
      <h1>Forgot password?</h1>
      <p class="mu sm">Enter the owner email address and we’ll send you a secure reset link.</p>
      <template v-if="!sent">
        <label for="reset-email">Email</label>
        <input id="reset-email" v-model="email" type="email" dir="ltr" autocomplete="email" required maxlength="254" />
        <p v-if="errorMessage" class="err-box" role="alert">{{ errorMessage }}</p>
        <button class="btn btn-lg btn-dark" type="submit" :disabled="busy || !email">
          {{ busy ? "Sending…" : "Send reset link" }}
        </button>
      </template>
      <p v-else class="sm" role="status">If that address belongs to an admin account, a password reset email is on its way. Check your inbox and spam folder.</p>
      <p style="margin-top: 18px"><NuxtLink to="/admin/login" class="sm" style="color: var(--orange-ink); text-decoration: underline">Back to admin login</NuxtLink></p>
    </form>
  </main>
</template>
