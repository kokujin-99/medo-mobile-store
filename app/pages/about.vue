<script setup lang="ts">
const { t } = useI18n();
const tl = useTList();
const localePath = useLocalePath();
useSeoMeta({ title: () => t("about.title"), description: () => t("seo.aboutDesc"), ogTitle: () => t("about.title"), ogDescription: () => t("seo.aboutDesc") });
</script>

<template>
  <div>
    <header class="w narrow page-head">
      <ol class="crumbs"><li><NuxtLink :to="localePath('/')">{{ t("nav.home") }}</NuxtLink></li><li aria-current="page">{{ t("about.title") }}</li></ol>
      <h1 class="h1">{{ t("about.title") }}</h1>
      <p class="lead">{{ t("about.lead") }}</p>
    </header>
    <section class="sec">
      <div class="w">
        <h2 class="h2" style="margin-bottom: 28px">{{ t("about.valuesTitle") }}</h2>
        <div class="bento">
          <article v-for="(v, i) in tl<{ t: string; d: string }>('about.values')" :key="v.t" v-reveal="i" class="tile">
            <span class="tile-ic"><AppIcon :name="['check', 'phone', 'pin'][i] || 'check'" /></span>
            <h3>{{ v.t }}</h3><p>{{ v.d }}</p>
          </article>
        </div>
        <ul class="facts" style="margin-top: 40px"><li v-for="x in tl('home.why')" :key="x"><span class="ck"><AppIcon name="check" /></span><span>{{ x }}</span></li></ul>
      </div>
    </section>
  </div>
</template>
