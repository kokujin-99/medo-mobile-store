<script setup lang="ts">
const { t } = useI18n();
const tl = useTList();
const localePath = useLocalePath();
const wizard = useWizard();
const siteUrl = useRuntimeConfig().public.siteUrl;
useSeoMeta({ title: () => t("repair.title"), description: () => t("seo.repairDesc"), ogTitle: () => t("repair.title"), ogDescription: () => t("seo.repairDesc") });
useHead(() => ({
  script: [{ type: "application/ld+json", key: "ld-service", innerHTML: jsonLd({ "@context": "https://schema.org", "@type": "Service", serviceType: "Mobile phone repair", areaServed: "6th of October City, Egypt", provider: { "@id": `${siteUrl}/#store` }, hasOfferCatalog: { "@type": "OfferCatalog", name: t("repair.title"), itemListElement: [...tl("repair.hw"), ...tl("repair.sw")].map((n) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: n } })) } }) }],
}));
</script>

<template>
  <div>
    <header class="w page-head split">
      <div>
        <ol class="crumbs"><li><NuxtLink :to="localePath('/')">{{ t("nav.home") }}</NuxtLink></li><li aria-current="page">{{ t("repair.title") }}</li></ol>
        <h1 class="h1">{{ t("repair.title") }}</h1>
        <p class="lead">{{ t("repair.lead") }}</p>
        <div class="row" style="margin-top: 24px">
          <button type="button" class="btn btn-lg" @click="wizard.repair()">{{ t("common.requestRepair") }}</button>
          <button type="button" class="btn btn-lg btn-wa" @click="wizard.repair()"><AppIcon name="wa" /><span>{{ t("common.whatsapp") }}</span></button>
        </div>
      </div>
      <figure class="pic"><img src="/img/repair.webp" :alt="t('img.repair')" width="720" height="720" fetchpriority="high" /></figure>
    </header>

    <section class="sec" style="padding-top: 24px">
      <div class="w">
        <div class="two">
          <div v-reveal class="card"><h2><span class="tile-ic"><AppIcon name="wrench" /></span>{{ t("repair.hwTitle") }}</h2><ul class="ckl"><li v-for="x in tl('repair.hw')" :key="x">{{ x }}</li></ul></div>
          <div v-reveal="1" class="card"><h2><span class="tile-ic"><AppIcon name="chip" /></span>{{ t("repair.swTitle") }}</h2><ul class="ckl"><li v-for="x in tl('repair.sw')" :key="x">{{ x }}</li></ul></div>
        </div>
        <p class="note" style="margin-top: 20px">{{ t("repair.disclaimer") }}</p>
      </div>
    </section>

    <section class="sec sec-t">
      <div class="w">
        <div class="sec-head"><h2 class="h2">{{ t("repair.howTitle") }}</h2></div>
        <ol class="steps"><li v-for="(s, i) in tl<{ t: string; d: string }>('repair.how')" :key="s.t" v-reveal="i"><h3>{{ s.t }}</h3><p class="mu">{{ s.d }}</p></li></ol>
      </div>
    </section>

    <section class="sec">
      <div class="w">
        <div class="sec-head"><h2 class="h2">{{ t("repair.requestTitle") }}</h2></div>
        <div class="two">
          <article v-for="([m, k, ic], i) in [['store', 'oStore', 'store'], ['pickup', 'oPickup', 'swap']]" :key="m" v-reveal="i" class="card opt-c">
            <span class="tile-ic"><AppIcon :name="ic!" /></span>
            <h3>{{ t(`wizard.${k}`) }}</h3>
            <p class="mu">{{ t(`wizard.${k}D`) }}</p>
            <button type="button" class="btn" @click="wizard.repair(m as 'store' | 'pickup')">{{ t("common.requestRepair") }}</button>
          </article>
        </div>
        <p class="note">{{ t("repair.privacy") }}</p>
      </div>
    </section>
  </div>
</template>
