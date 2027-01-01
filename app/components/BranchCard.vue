<script setup lang="ts">
import type { Branch } from "#shared/types";
const props = defineProps<{ b: Branch }>();
const { t, locale } = useI18n();
const { tx } = useLoc();
const { data: site } = useSite();
const showMap = ref(false);
const q = computed(() => props.b.map_query.slice(0, 120));
const embed = computed(() => `https://maps.google.com/maps?q=${encodeURIComponent(q.value)}&hl=${locale.value}&z=16&output=embed`);
const dir = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q.value)}`);
const addr = computed(() => tx(props.b, "address") || t("common.addressTbc"));
</script>

<template>
  <article class="br">
    <div v-if="q" class="map" :class="{ on: showMap }">
      <iframe
        v-if="showMap"
        :src="embed"
        :title="`${t('common.map')}: ${tx(b, 'name')}`"
        loading="lazy"
        referrerpolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      />
      <template v-else>
        <span class="map-pin"><AppIcon name="pin" /></span>
        <button type="button" class="btn btn-o btn-sm" style="background: var(--surface)" @click="showMap = true">{{ t("common.showMap") }}</button>
        <p class="map-n">{{ t("common.mapNote") }}</p>
      </template>
    </div>
    <div class="br-b">
      <span class="br-ic"><AppIcon name="store" /></span>
      <div>
        <h3>{{ tx(b, "name") }}</h3>
        <p class="mu">{{ tx(site?.settings, "city") }}</p>
        <p class="mu sm">{{ addr }}</p>
        <p v-if="tx(b, 'hours')" class="sm" style="margin-top: 6px"><AppIcon name="clock" style="display: inline; vertical-align: -4px; width: 16px" /> {{ tx(b, "hours") }}</p>
        <div class="row">
          <a class="btn btn-wa btn-sm" :href="waLink(b.phone, t('wizard.general'))" target="_blank" rel="noopener noreferrer"><AppIcon name="wa" /><span>{{ t("common.whatsapp") }}</span></a>
          <a class="btn btn-o btn-sm" :href="`tel:+${b.phone}`"><AppIcon name="call" /><span>{{ t("common.call") }}</span></a>
          <a v-if="q" class="btn btn-o btn-sm" :href="dir" target="_blank" rel="noopener noreferrer"><AppIcon name="pin" /><span>{{ t("common.directions") }}</span></a>
        </div>
        <p class="mu sm" style="margin-top: 8px"><bdi dir="ltr">+{{ b.phone }}</bdi></p>
      </div>
    </div>
  </article>
</template>
