<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
const { data: site } = await useSite();
useSeoMeta({ title: () => t("contact.title"), description: () => t("seo.contactDesc"), ogTitle: () => t("contact.title"), ogDescription: () => t("seo.contactDesc") });
</script>

<template>
  <div>
    <header class="w page-head split">
      <div>
        <ol class="crumbs"><li><NuxtLink :to="localePath('/')">{{ t("nav.home") }}</NuxtLink></li><li aria-current="page">{{ t("contact.title") }}</li></ol>
        <h1 class="h1">{{ t("contact.title") }}</h1>
        <p class="lead">{{ t("contact.lead") }}</p>
        <p v-if="site?.settings.email" style="margin-top: 14px"><a class="lnk" :href="`mailto:${site.settings.email}`"><AppIcon name="mail" />{{ site.settings.email }}</a></p>
        <div class="row" style="margin-top: 24px"><button type="button" class="btn btn-lg btn-wa" @click="useWizard().general()"><AppIcon name="wa" /><span>{{ t("common.askAny") }}</span></button></div>
      </div>
      <figure class="pic"><img src="/img/customer-service.webp" :alt="t('img.support')" width="720" height="720" fetchpriority="high" /></figure>
    </header>
    <section class="w" style="padding-bottom: 80px">
      <div class="brs"><BranchCard v-for="(b, i) in site?.branches || []" :key="b.id" v-reveal="i" :b="b" /></div>
    </section>
  </div>
</template>
