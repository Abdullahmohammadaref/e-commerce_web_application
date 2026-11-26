<!--
  @component DiscoveryCardStrip
  @description Horizontal scrollable navigation cards row rendered above the catalog toolbar on
  /catalogue (top categories), /categories/:slug (subcategories), and /brands (brands directory),
  matching Stitch discovery prototypes with crisp 90-degree edges.
-->

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/localeStore'
import type { Brand, Category } from '@/types/catalog'

const props = defineProps<{
  mode: 'category' | 'brand'
  items: ReadonlyArray<Category | Brand>
  parentSlug?: string
}>()

const localeStore = useLocaleStore()
const scrollerRef = ref<HTMLElement | null>(null)

function resolveAsset(src?: string): string {
  if (!src) return ''
  if (src.startsWith('http') || src.startsWith('data:')) return src
  const base = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
  return `${base}${src}`
}

function getCardImage(item: Category | Brand): string {
  if (props.mode === 'brand') {
    const b = item as Brand
    return resolveAsset(b.logoUrl || b.image)
  }
  const c = item as Category
  return resolveAsset(c.image)
}

function getCardRoute(item: Category | Brand): string {
  const token = item.slug || item._id
  if (props.mode === 'brand') {
    return `/brands/${token}`
  }
  if (props.parentSlug) {
    return `/categories/${props.parentSlug}/${token}`
  }
  return `/categories/${token}`
}

function scrollByStep(direction: 1 | -1) {
  const el = scrollerRef.value
  if (!el) return
  const factor = localeStore.isRtl ? -direction : direction
  el.scrollBy({ left: factor * 320, behavior: 'smooth' })
}
</script>

<template>
  <section v-if="items.length > 0" class="kz-card-strip-section">
    <div class="kz-strip-container">
      <div class="kz-strip-controls" v-if="items.length > 5">
        <button
          type="button"
          class="kz-strip-arrow"
          :aria-label="localeStore.isRtl ? 'السابق' : 'Previous'"
          @click="scrollByStep(-1)"
        >
          {{ localeStore.isRtl ? '→' : '←' }}
        </button>
        <button
          type="button"
          class="kz-strip-arrow"
          :aria-label="localeStore.isRtl ? 'التالي' : 'Next'"
          @click="scrollByStep(1)"
        >
          {{ localeStore.isRtl ? '←' : '→' }}
        </button>
      </div>

      <div ref="scrollerRef" class="kz-card-strip-track" role="list">
        <RouterLink
          v-for="item in items"
          :key="item._id"
          :to="getCardRoute(item)"
          class="kz-discovery-tile"
          :class="{ 'is-brand': mode === 'brand' }"
          role="listitem"
        >
          <div class="kz-tile-media">
            <img
              v-if="getCardImage(item)"
              :src="getCardImage(item)"
              :alt="localeStore.localize(item.name, '')"
              class="kz-tile-img"
              loading="lazy"
            />
            <div v-else class="kz-tile-placeholder">
              <span class="kz-tile-placeholder-text">{{
                localeStore.localize(item.name, '')
              }}</span>
            </div>
          </div>

          <div class="kz-tile-footer">
            <span class="kz-tile-title">{{ localeStore.localize(item.name, '') }}</span>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.kz-card-strip-section {
  background: var(--kz-surface-white, #ffffff);
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  padding: 1.5rem 0;
}

.kz-strip-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1.5rem;
  position: relative;
}

.kz-strip-controls {
  display: flex;
  justify-content: flex-end;
  gap: 0.4rem;
  margin-bottom: 0.75rem;
}

.kz-strip-arrow {
  width: 2rem;
  height: 2rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.kz-strip-arrow:hover {
  border-color: var(--kz-obsidian, #121110);
  background: var(--kz-surface-stone, #f5f2ed);
}

.kz-card-strip-track {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  padding-bottom: 0.25rem;
  scrollbar-width: thin;
}

.kz-discovery-tile {
  flex: 0 0 186px;
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  background: var(--kz-canvas-bg, #fcfbf9);
  text-decoration: none;
  color: var(--kz-text-primary, #121110);
  transition:
    border-color 0.2s ease,
    transform 0.2s ease;
}

@media (max-width: 768px) {
  .kz-discovery-tile {
    flex: 0 0 152px;
  }
}

.kz-discovery-tile:hover {
  border-color: var(--kz-gold, #c5a880);
}

.kz-tile-media {
  aspect-ratio: 4 / 3;
  background: #f5f2ed;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
}

.kz-discovery-tile.is-brand .kz-tile-media {
  background: #ffffff;
  padding: 0.85rem;
}

.kz-tile-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.kz-discovery-tile.is-brand .kz-tile-img {
  object-fit: contain;
}

.kz-tile-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem;
  text-align: center;
  background: #f5f2ed;
}

.kz-tile-placeholder-text {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--kz-text-secondary, #5c554e);
}

.kz-tile-footer {
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.kz-tile-title {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--kz-obsidian, #121110);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
