<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
const { data: site } = useSite();
const { tx } = useLoc();
const year = new Date().getFullYear();
const s = computed(() => site.value?.settings);
const branches = computed(() => site.value?.branches || []);
const cats = computed(() => site.value?.categories || []);
</script>

<template>
  <footer class="ftr">
    <div class="w fg">
      <div>
        <NuxtLink class="brand" :to="localePath('/')"><img src="/img/logo.webp" width="42" height="42" alt="" loading="lazy" /><span><b>MeDo</b> Mobile Store</span></NuxtLink>
        <p class="mu">{{ t("footer.tagline") }}</p>
        <div v-if="s && (s.facebook || s.instagram || s.tiktok)" class="social">
          <a v-if="s.facebook" :href="s.facebook" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><AppIcon name="fb" /></a>
          <a v-if="s.instagram" :href="s.instagram" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><AppIcon name="ig" /></a>
          <a v-if="s.tiktok" :href="s.tiktok" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><AppIcon name="tt" /></a>
        </div>
      </div>
      <div>
        <h2 class="fh">{{ t("footer.shop") }}</h2>
        <NuxtLink v-for="c in cats" :key="c.id" :to="localePath(`/category/${c.slug}`)">{{ tx(c, "name") }}</NuxtLink>
      </div>
      <div>
        <h2 class="fh">{{ t("footer.store") }}</h2>
        <NuxtLink :to="localePath('/repair')">{{ t("nav.repair") }}</NuxtLink>
        <NuxtLink :to="localePath('/about')">{{ t("nav.about") }}</NuxtLink>
        <NuxtLink :to="localePath('/contact')">{{ t("nav.contact") }}</NuxtLink>
        <NuxtLink :to="localePath('/saved')">{{ t("nav.favorites") }}</NuxtLink>
      </div>
      <div>
        <h2 class="fh">{{ t("common.whatsapp") }}</h2>
        <a v-for="b in branches" :key="b.id" :href="waLink(b.phone, t('wizard.general'))" target="_blank" rel="noopener noreferrer">
          {{ tx(b, "name") }}<br /><bdi dir="ltr" class="sm">+{{ b.phone }}</bdi>
        </a>
      </div>
    </div>
    <div class="w fbot">
      <p>© {{ year }} {{ s?.store_name || "MeDo Mobile Store" }} · {{ tx(s, "city") }}</p>
      <p>{{ t("footer.rights") }}</p>
    </div>
  </footer>
</template>
