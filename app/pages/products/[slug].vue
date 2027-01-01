<script setup lang="ts">
import type { Product } from "#shared/types";
const { t, locale } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const config = useRuntimeConfig();
const { tx } = useLoc();
const img = useImg();
const price = usePrice();
const wizard = useWizard();
const fav = useFavorites();
const toast = useToast();

const slug = computed(() => String(route.params.slug || ""));
const { data, error } = await useFetch<{ product: Product; related: Product[] }>(() => `/api/products/${slug.value}`, { key: () => `product:${slug.value}` });
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: "Product not found", fatal: true });

const p = computed(() => data.value!.product);
const name = computed(() => tx(p.value, "name"));
const desc = computed(() => tx(p.value, "description"));
const brand = computed(() => p.value.brand || tx(p.value.category, "name"));
const hasPrice = computed(() => p.value.price_verified && p.value.price != null);
const url = computed(() => config.public.siteUrl + localePath(`/products/${p.value.slug}`));
const ogImg = computed(() => { const f = p.value.images[0]; return f ? (f.path.startsWith("/") ? config.public.siteUrl + f.path : img(f.path)) : `${config.public.siteUrl}/og.jpg`; });

// gallery
const track = ref<HTMLElement>();
const cur = ref(0);
const onScroll = () => { const el = track.value; if (el) cur.value = Math.round(Math.abs(el.scrollLeft) / el.clientWidth); };
const goTo = (i: number) => { const el = track.value; if (!el) return; const n = p.value.images.length; i = (i + n) % n; el.scrollTo({ left: (locale.value === "ar" ? -1 : 1) * i * el.clientWidth, behavior: "smooth" }); cur.value = i; };

// sticky mobile CTA appears once the main CTA scrolls away
const cta = ref<HTMLElement>();
const showSticky = ref(false);
let io: IntersectionObserver | undefined;
onMounted(() => {
  fav.seen(p.value.slug);
  $fetch(`/api/products/${p.value.slug}/view`, { method: "POST" }).catch(() => {});
  if (cta.value) { io = new IntersectionObserver(([e]) => (showSticky.value = !e!.isIntersecting && e!.boundingClientRect.top < 0)); io.observe(cta.value); }
});
onBeforeUnmount(() => io?.disconnect());

async function share() {
  const d = { title: name.value, url: url.value };
  try {
    if (navigator.share) await navigator.share(d);
    else { await navigator.clipboard.writeText(url.value); toast.push(t("common.copied")); }
  } catch { /* cancelled */ }
}
const toggleFav = () => { const was = fav.has(p.value.slug); fav.toggle(p.value.slug); toast.push(was ? t("common.unsave") : t("common.saved")); };

const metaDesc = computed(() => (desc.value ? desc.value.slice(0, 155) : t("seo.productDesc", { name: name.value, specs: p.value.specs ? p.value.specs + "." : "" })));
useSeoMeta({ title: name, description: metaDesc, ogTitle: name, ogDescription: metaDesc, ogImage: ogImg, ogType: "product" as never, twitterImage: ogImg });
useHead(() => ({
  script: [
    {
      type: "application/ld+json",
      key: "ld-product",
      innerHTML: jsonLd({
        "@context": "https://schema.org",
        "@type": "Product",
        name: name.value,
        sku: p.value.sku || p.value.slug,
        url: url.value,
        image: p.value.images.map((i) => (i.path.startsWith("/") ? config.public.siteUrl + i.path : img(i.path))),
        description: metaDesc.value,
        brand: p.value.brand ? { "@type": "Brand", name: p.value.brand } : undefined,
        category: p.value.category?.name_en,
        itemCondition: `https://schema.org/${p.value.condition === "new" ? "NewCondition" : p.value.condition === "used" ? "UsedCondition" : "RefurbishedCondition"}`,
        ...(hasPrice.value
          ? { offers: { "@type": "Offer", url: url.value, priceCurrency: "EGP", price: p.value.price, itemCondition: `https://schema.org/${p.value.condition === "new" ? "NewCondition" : "UsedCondition"}`, availability: `https://schema.org/${p.value.stock_status === "out" ? "OutOfStock" : p.value.stock_status === "low" ? "LimitedAvailability" : "InStock"}`, seller: { "@id": `${config.public.siteUrl}/#store` } } }
          : {}),
      }),
    },
    {
      type: "application/ld+json",
      key: "ld-crumbs",
      innerHTML: jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: t("nav.home"), item: config.public.siteUrl + localePath("/") },
        ...(p.value.category ? [{ "@type": "ListItem", position: 2, name: tx(p.value.category, "name"), item: config.public.siteUrl + localePath(`/category/${p.value.category.slug}`) }] : []),
        { "@type": "ListItem", position: 3, name: name.value, item: url.value },
      ] }),
    },
  ],
}));
</script>

<template>
  <div>
    <section class="w page-head" style="padding-bottom: 72px">
      <ol class="crumbs">
        <li><NuxtLink :to="localePath('/')">{{ t("nav.home") }}</NuxtLink></li>
        <li v-if="p.category"><NuxtLink :to="localePath(`/category/${p.category.slug}`)">{{ tx(p.category, "name") }}</NuxtLink></li>
        <li aria-current="page">{{ name }}</li>
      </ol>
      <div class="det">
        <div class="gal" role="region" :aria-label="t('products.gallery')">
          <div class="gal-main">
            <div ref="track" class="gal-track" @scroll.passive="onScroll">
              <figure v-for="(im, i) in p.images" :key="im.id" :aria-label="t('products.photo', { n: i + 1, total: p.images.length })">
                <img :src="img(im.path)" :alt="i === 0 ? name : `${name} — ${i + 1}`" :width="im.width" :height="im.height" :loading="i === 0 ? 'eager' : 'lazy'" :fetchpriority="i === 0 ? 'high' : undefined" decoding="async" />
              </figure>
              <figure v-if="!p.images.length"><AppIcon :name="p.category?.icon || 'phone'" :size="96" /></figure>
            </div>
            <template v-if="p.images.length > 1">
              <button type="button" class="ib gal-nav prev" :aria-label="t('wizard.back')" @click="goTo(cur - 1)"><AppIcon name="back" class="flip" /></button>
              <button type="button" class="ib gal-nav next" :aria-label="t('wizard.next')" @click="goTo(cur + 1)"><AppIcon name="next" class="flip" /></button>
              <div class="gal-dots" aria-hidden="true"><span v-for="(im, i) in p.images" :key="im.id" :class="{ on: i === cur }" /></div>
            </template>
          </div>
          <div v-if="p.images.length > 1" class="thumbs">
            <button v-for="(im, i) in p.images" :key="im.id" type="button" :aria-current="i === cur" :aria-label="t('products.photo', { n: i + 1, total: p.images.length })" @click="goTo(i)">
              <img :src="img(im.path)" alt="" width="76" height="76" loading="lazy" />
            </button>
          </div>
        </div>

        <div class="det-info">
          <p class="pc-br">{{ brand }}</p>
          <h1>{{ name }}</h1>
          <p v-if="hasPrice" class="price-big"><bdi>{{ price(p.price) }}</bdi><s v-if="p.compare_at && p.compare_at > (p.price || 0)"><bdi>{{ price(p.compare_at) }}</bdi></s></p>
          <p v-else class="price-big ask">{{ t("common.askPrice") }}</p>
          <p class="stock" :class="p.stock_status">{{ t(`stock.${p.stock_status}`) }}</p>

          <dl class="spec">
            <template v-if="p.category"><dt>{{ t("products.category") }}</dt><dd><NuxtLink :to="localePath(`/category/${p.category.slug}`)">{{ tx(p.category, "name") }}</NuxtLink></dd></template>
            <dt>{{ t("products.condition") }}</dt><dd>{{ t(`common.${p.condition}`) }}</dd>
            <template v-if="p.storage"><dt>{{ t("products.storage") }}</dt><dd><bdi dir="ltr">{{ p.storage }}</bdi></dd></template>
            <template v-if="p.specs"><dt>{{ t("products.specs") }}</dt><dd><bdi dir="ltr">{{ p.specs }}</bdi></dd></template>
            <dt>{{ t("products.reference") }}</dt><dd><bdi dir="ltr">{{ p.sku || p.slug }}</bdi></dd>
          </dl>

          <div ref="cta" class="det-cta">
            <button type="button" class="btn btn-wa btn-lg" @click="wizard.product(p)"><AppIcon name="wa" /><span>{{ t("common.ask") }}</span></button>
            <ClientOnly>
              <button type="button" class="ib heart" style="position: static" :aria-pressed="fav.has(p.slug)" :aria-label="fav.has(p.slug) ? t('common.unsave') : t('common.save')" @click="toggleFav"><AppIcon name="heart" /></button>
            </ClientOnly>
            <button type="button" class="ib" :aria-label="t('common.share')" @click="share"><AppIcon name="share" /></button>
          </div>
          <div v-if="desc" class="desc"><h2>{{ t("products.description") }}</h2><p>{{ desc }}</p></div>
        </div>
      </div>
    </section>

    <section v-if="data?.related.length" class="sec sec-t">
      <div class="w">
        <div class="sec-head"><h2 class="h2">{{ t("products.related") }}</h2></div>
        <div class="grid"><ProductCard v-for="(r, i) in data.related" :key="r.id" v-reveal="i" :p="r" /></div>
      </div>
    </section>

    <div class="sticky-cta" :class="{ show: showSticky }" :aria-hidden="!showSticky">
      <p>{{ name }}</p>
      <button type="button" class="btn btn-wa" :tabindex="showSticky ? 0 : -1" @click="wizard.product(p)"><AppIcon name="wa" /><span>{{ t("common.ask") }}</span></button>
    </div>
  </div>
</template>
