<script setup lang="ts">
import type { NuxtError } from "#app";
const props = defineProps<{ error: NuxtError }>();
const isAdmin = computed(() => useRoute().path.startsWith("/admin"));
const { t } = useI18n();
const localePath = useLocalePath();
const is404 = computed(() => props.error.statusCode === 404);
useSeoMeta({ title: () => (is404.value ? t("error.404") : t("error.500")), robots: "noindex" });
const home = () => clearError({ redirect: isAdmin.value ? "/admin" : localePath("/") });
</script>

<template>
  <NuxtLayout :name="isAdmin ? 'admin' : 'default'">
    <section class="err-page">
      <div>
        <p class="err-code">{{ error.statusCode || 500 }}</p>
        <h1 class="h2" style="margin-top: 12px">{{ is404 ? t("error.404") : t("error.500") }}</h1>
        <p class="lead" style="margin-inline: auto">{{ is404 ? t("error.404d") : t("common.error") }}</p>
        <div class="row" style="justify-content: center; margin-top: 28px">
          <button type="button" class="btn btn-lg" @click="home">{{ t("error.home") }}</button>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>
