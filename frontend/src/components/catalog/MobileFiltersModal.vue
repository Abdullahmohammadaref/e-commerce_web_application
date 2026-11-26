<!--
  @component MobileFiltersModal
  @description Full-screen mobile filter panel hosting shared two-tier DynamicFilterBody,
  without product count chrome, with high-contrast sticky Apply CTA.
-->

<script setup lang="ts">
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import DynamicFilterBody from './DynamicFilterBody.vue'

defineProps<{
  hideCategoryFilter?: boolean
  hideBrandFilter?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'apply'): void
  (e: 'refresh'): void
}>()

const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()

function handleApply() {
  emit('apply')
  emit('close')
}

function handleReset() {
  catalogStore.resetFilters()
  emit('refresh')
}
</script>

<template>
  <div class="kz-mobile-filter-modal" role="dialog" aria-modal="true">
    <!-- Top Header -->
    <div class="kz-mobile-header">
      <div class="kz-header-left">
        <button type="button" class="kz-close-btn" aria-label="Close" @click="emit('close')">
          ✕
        </button>
        <div class="kz-mobile-title-row">
          <h2 class="kz-mobile-title">{{ localeStore.dict.catalog.filterDrawerTitle }}</h2>
          <span v-if="catalogStore.activeFiltersCount > 0" class="kz-active-badge">
            {{ catalogStore.activeFiltersCount }}
          </span>
        </div>
      </div>
      <button type="button" class="kz-reset-text-btn" @click="handleReset">
        {{ localeStore.dict.catalog.clearFilters }}
      </button>
    </div>

    <!-- Scrollable Dynamic Filter Body -->
    <div class="kz-mobile-body">
      <DynamicFilterBody
        :hide-category-filter="hideCategoryFilter"
        :hide-brand-filter="hideBrandFilter"
        @filter-changed="emit('refresh')"
      />
    </div>

    <!-- Sticky Bottom Apply CTA -->
    <div class="kz-mobile-footer">
      <button type="button" class="kz-apply-btn" @click="handleApply">
        {{ localeStore.dict.catalog.applyFilters }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.kz-mobile-filter-modal {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: var(--kz-surface-white, #ffffff);
  display: flex;
  flex-direction: column;
}

.kz-mobile-header {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fdfcfb;
}

.kz-header-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.kz-close-btn {
  background: transparent;
  border: none;
  font-size: 1.25rem;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  padding: 0.25rem;
}

.kz-mobile-title-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.kz-mobile-title {
  font-family: var(--kz-font-serif, Georgia, serif);
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--kz-obsidian, #121110);
  margin: 0;
}

.kz-active-badge {
  font-family: monospace;
  font-size: 0.7rem;
  background: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
  padding: 0.1rem 0.4rem;
  font-weight: 700;
}

.kz-reset-text-btn {
  background: transparent;
  border: none;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--kz-text-muted, #8c827a);
  cursor: pointer;
}

.kz-mobile-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem;
}

.kz-mobile-footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--kz-border, #e5e0dc);
  background: #fdfcfb;
}

.kz-apply-btn {
  width: 100%;
  padding: 0.875rem;
  background: var(--kz-obsidian, #121110);
  border: 1px solid var(--kz-obsidian, #121110);
  border-radius: 0px;
  color: var(--kz-surface-white, #ffffff);
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
}

.kz-apply-btn:hover {
  background: var(--kz-gold, #c5a880);
  border-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
}
</style>
