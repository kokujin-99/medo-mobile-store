<script setup lang="ts">
import type { Product } from "#shared/types";
const props = defineProps<{ p: Product; eager?: boolean }>();
const { t } = useI18n();
const { tx } = useLoc();
const img = useImg();
const price = usePrice();
const localePath = useLocalePath();
const wizard = useWizard();
const fav = useFavorites();
const toast = useToast();

const name = computed(() => tx(props.p, "name"));
const brand = computed(() => props.p.brand || tx(props.p.category, "name"));
const hasPrice = computed(() => props.p.price_verified && props.p.price != null);
const [first, second] = [computed(() => props.p.images[0]), computed(() => props.p.images[1])];
const toggle = () => {
  const was = fav.has(props.p.slug);
  fav.toggle(props.p.slug);
  toast.push(was ? t("common.unsave") : t("common.saved"));
};
</script>

<template>
  <article class="pc">
    <div class="pc-img">
      <img v-if="first" :src="img(first.path)" :alt="name" :width="first.width" :height="first.height" :loading="eager ? 'eager' : 'lazy'" decoding="async" />
      <AppIcon v-else :name="p.category?.icon || 'phone'" :size="56" />
      <img v-if="second" class="alt" :src="img(second.path)" alt="" :width="second.width" :height="second.height" loading="lazy" decoding="async" />
      <div class="pc-tags">
        <em v-if="p.condition !== 'new'" class="tag">{{ t(`common.${p.condition}`) }}</em>
        <em v-if="p.compare_at && p.price && p.compare_at > p.price" class="tag tag-o">−{{ Math.round(100 - (p.price / p.compare_at) * 100) }}%</em>
        <em v-if="p.stock_status === 'low'" class="tag tag-m">{{ t("stock.low") }}</em>
      </div>
    </div>
    <ClientOnly>
      <button type="button" class="heart" :aria-pressed="fav.has(p.slug)" :aria-label="`${fav.has(p.slug) ? t('common.unsave') : t('common.save')}: ${name}`" @click="toggle"><AppIcon name="heart" /></button>
    </ClientOnly>
    <div class="pc-b">
      <p class="pc-br">{{ brand }}</p>
      <h3><NuxtLink :to="localePath(`/products/${p.slug}`)">{{ name }}</NuxtLink></h3>
      <p v-if="p.specs" class="pc-sp"><bdi dir="ltr">{{ p.specs }}</bdi></p>
      <div class="pc-f">
        <span v-if="hasPrice" class="pc-pr"><bdi>{{ price(p.price) }}</bdi><s v-if="p.compare_at && p.compare_at > (p.price || 0)"><bdi>{{ price(p.compare_at) }}</bdi></s></span>
        <span v-else class="pc-pr ask">{{ t("common.askPrice") }}</span>
        <button type="button" class="ib ib-wa" @click="wizard.product(p)"><AppIcon name="wa" /><span class="sr">{{ t("common.ask") }}: {{ name }}</span></button>
      </div>
    </div>
  </article>
</template>
