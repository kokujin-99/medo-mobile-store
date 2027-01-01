<script setup lang="ts">
import type { ProductList } from "#shared/types";
const { t, locale } = useI18n();
const tl = useTList();
const localePath = useLocalePath();
const { data: site } = await useSite();
const { tx } = useLoc();
const img = useImg();
const wizard = useWizard();
const config = useRuntimeConfig();

const { data: feat } = await useFetch<ProductList>("/api/products", { key: "featured", query: { featured: "1", per: 8 } });\nconst { data: heroConfig } = await useFetch<{title_en?:string;title_ar?:string;lead_en?:string;lead_ar?:string;core?:string;floating?:string[]}>("/api/homepage-hero", { key: "homepage-hero" });
const featured = computed(() => feat.value?.items || []);
const ringImgs = computed(() => featured.value.filter((p) => p.images[0]).slice(0, 7).map((p) => img(p.images[0]!.path)));

// slow crossfade through featured products in the orbit core
const idx = ref(0);
const fading = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || ringImgs.value.length < 5) return;
  timer = setInterval(() => {
    fading.value = true;
    setTimeout(() => { idx.value = (idx.value + 1) % (ringImgs.value.length - 3); fading.value = false; }, 600);
  }, 4200);
});
onBeforeUnmount(() => clearInterval(timer));
const heroImage = (path?: string) => !path ? "" : /^https?:\\/\\//i.test(path) || path.startsWith("/") ? path : img(path);
const core = computed(() => heroImage(heroConfig.value?.core) || ringImgs.value[3 + idx.value] || ringImgs.value[0]);
const satellites = computed(() => [0,1,2].map(i => heroImage(heroConfig.value?.floating?.[i]) || ringImgs.value[i] || "")); 
const heroTitle = computed(() => (locale.value === "ar" ? heroConfig.value?.title_ar : heroConfig.value?.title_en) || t("home.title"));
const heroLead = computed(() => (locale.value === "ar" ? heroConfig.value?.lead_ar : heroConfig.value?.lead_en) || t("home.lead"));

const services = computed(() => tl<{ t: string; d: string }>("home.services"));
const faq = computed(() => tl<{ q: string; a: string }>("home.faq"));
const stats = computed(() => tl<{ n: string; l: string }>("home.stats"));
const SVC_ICON = ["wrench", "chip", "swap", "phone", "plug"];

useSeoMeta({ title: () => t("seo.homeTitle"), description: () => t("seo.homeDesc"), ogTitle: () => t("seo.homeTitle"), ogDescription: () => t("seo.homeDesc") });
useHead(() => ({
  script: [
    {
      type: "application/ld+json",
      key: "ld-store",
      innerHTML: jsonLd({
        "@context": "https://schema.org",
        "@type": "MobilePhoneStore",
        "@id": `${config.public.siteUrl}/#store`,
        name: site.value?.settings.store_name || "MeDo Mobile Store",
        url: config.public.siteUrl,
        logo: `${config.public.siteUrl}/img/logo.webp`,
        image: `${config.public.siteUrl}/og.jpg`,
        telephone: site.value ? `+${site.value.settings.whatsapp}` : undefined,
        priceRange: "$$",
        address: { "@type": "PostalAddress", addressLocality: "6th of October City", addressRegion: "Giza", addressCountry: "EG" },
        sameAs: [site.value?.settings.facebook, site.value?.settings.instagram, site.value?.settings.tiktok].filter(Boolean),
        department: (site.value?.branches || []).map((b) => ({
          "@type": "MobilePhoneStore",
          name: `${site.value?.settings.store_name} — ${b.name_en}`,
          telephone: `+${b.phone}`,
          address: { "@type": "PostalAddress", streetAddress: b.address_en || undefined, addressLocality: "6th of October City", addressCountry: "EG" },
          ...(/^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(b.map_query) ? { geo: { "@type": "GeoCoordinates", latitude: Number(b.map_query.split(",")[0]), longitude: Number(b.map_query.split(",")[1]) } } : {}),
        })),
        makesOffer: [{ "@type": "Offer", itemOffered: { "@type": "Service", name: "Mobile phone repair" } }],
      }),
    },
    {
      type: "application/ld+json",
      key: "ld-faq",
      innerHTML: jsonLd({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: locale.value, mainEntity: faq.value.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }),
    },
  ],
}));
</script>

<template>
  <div>
    <section class="hero">
      <div class="w hg">
        <div>
          <span class="chip-loc"><span class="dot"><AppIcon name="pin" /></span>{{ tx(site?.settings, "city") }}</span>
          <h1>{{ heroTitle }}</h1>
          <p class="lead">{{ heroLead }}</p>
          <div class="row">
            <button type="button" class="btn btn-wa btn-lg" @click="wizard.general()"><AppIcon name="wa" /><span>{{ t("common.ask") }}</span></button>
            <NuxtLink class="btn btn-o btn-lg" :to="localePath('/products')">{{ t("common.explore") }} <AppIcon name="arrow" class="flip" /></NuxtLink>
          </div>
          <ul class="facts">
            <li v-for="x in tl('home.why')" :key="x"><span class="ck"><AppIcon name="check" /></span><span>{{ x }}</span></li>
          </ul>
        </div>
        <div class="orbit" aria-hidden="true">
          <span class="orbit-dash" />
          <span class="orbit-ring" />
          <div class="orbit-core"><img v-if="core" :src="core" alt="" width="560" height="560" fetchpriority="high" :class="{ out: fading }" /></div>
          <div class="orbit-spin">
            <figure v-for="(src, i) in satellites" :key="i" class="orbit-sat"><img :src="src" alt="" width="200" height="200" loading="lazy" /></figure>
          </div>
          <span class="orbit-badge"><span class="live" />{{ t("home.kicker") }}</span>
        </div>
      </div>
    </section>

    <div class="ticker" aria-hidden="true">
      <div class="ticker-track">
        <ul v-for="n in 2" :key="n"><li v-for="x in [...tl('home.ticker'), ...tl('home.ticker')]" :key="x + n">{{ x }}</li></ul>
      </div>
    </div>

    <section id="services" class="sec">
      <div class="w">
        <div class="sec-head">
          <div><p class="eyebrow">01</p><h2 class="h2">{{ t("home.servicesTitle") }}</h2></div>
          <NuxtLink class="btn btn-o" :to="localePath('/repair')">{{ t("nav.repair") }} <AppIcon name="arrow" class="flip" /></NuxtLink>
        </div>
        <div class="bento">
          <article v-for="(s, i) in services" :key="s.t" v-reveal="i" class="tile">
            <span class="tile-n">0{{ i + 1 }}</span>
            <span class="tile-ic"><AppIcon :name="SVC_ICON[i] || 'phone'" /></span>
            <h3>{{ s.t }}</h3>
            <p>{{ s.d }}</p>
            <button type="button" class="lnk" @click="wizard.general(t('home.serviceMsg', { service: s.t }))">{{ t("common.ask") }} <AppIcon name="arrow" class="flip" /></button>
          </article>
        </div>
      </div>
    </section>

    <section class="sec sec-t">
      <div class="w">
        <div class="sec-head"><div><p class="eyebrow">02</p><h2 class="h2">{{ t("home.catTitle") }}</h2></div></div>
        <div class="cats">
          <NuxtLink v-for="(c, i) in site?.categories || []" :key="c.id" v-reveal="i" class="cat" :to="localePath(`/category/${c.slug}`)">
            <span class="cat-ic"><AppIcon :name="c.icon" /></span>
            <span>{{ tx(c, "name") }}</span>
            <span class="cat-c">{{ c.count ? t("common.results", { n: c.count }, c.count) : t("common.askAny") }}</span>
            <AppIcon name="arrow" class="cat-arrow" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <section v-if="featured.length" class="sec">
      <div class="w">
        <div class="sec-head">
          <div><p class="eyebrow">03</p><h2 class="h2">{{ t("home.featTitle") }}</h2><p class="lead">{{ t("home.featLead") }}</p></div>
          <NuxtLink class="btn btn-o" :to="localePath('/products')">{{ t("common.viewAll") }} <AppIcon name="arrow" class="flip" /></NuxtLink>
        </div>
        <div class="grid">
          <ProductCard v-for="(p, i) in featured" :key="p.id" v-reveal="i % 4" :p="p" />
        </div>
      </div>
    </section>

    <section class="sec" style="padding-top: 0">
      <div class="w">
        <div v-reveal class="band">
          <div class="band-g">
            <div>
              <p class="eyebrow" style="color: var(--orange-2)">04</p>
              <h2>{{ t("home.repairTitle") }}</h2>
              <p>{{ t("home.repairLead") }}</p>
              <div class="stats"><div v-for="s in stats" :key="s.l"><b>{{ s.n }}</b><span>{{ s.l }}</span></div></div>
            </div>
            <div class="band-side">
              <img class="band-pic" src="/img/repair.webp" :alt="t('img.repair')" width="720" height="720" loading="lazy" decoding="async" />
            <div class="row">
              <NuxtLink class="btn btn-lg" :to="localePath('/repair')">{{ t("common.requestRepair") }}</NuxtLink>
              <button type="button" class="btn btn-lg btn-ghost" @click="wizard.repair()"><AppIcon name="wa" /><span>{{ t("common.whatsapp") }}</span></button>
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec-t">
      <div class="w faq-g">
        <div>
          <p class="eyebrow">05</p><h2 class="h2">{{ t("home.faqTitle") }}</h2>
          <img v-reveal class="faq-pic" src="/img/customer-service.webp" :alt="t('img.support')" width="720" height="720" loading="lazy" decoding="async" />
        </div>
        <FaqList :items="faq" />
      </div>
    </section>

    <section class="sec">
      <div class="w">
        <div class="sec-head"><div><p class="eyebrow">06</p><h2 class="h2">{{ t("home.visitTitle") }}</h2><p class="lead">{{ t("home.visitLead") }}</p></div></div>
        <div class="brs"><BranchCard v-for="b in site?.branches || []" :key="b.id" v-reveal :b="b" /></div>
      </div>
    </section>
  </div>
</template>
