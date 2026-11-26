<!--
  @component FiltersDrawer
  @description Desktop slide-over two-tier filter drawer hosting pinned global filters
  (tri-state Category tree, Brand, Price, Finish, In Stock) and category-scoped dynamic specs.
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
  <div class="kz-drawer-overlay" @click.self="emit('close')">
    <div class="kz-drawer-panel" role="dialog" aria-modal="true">
      <!-- Header -->
      <div class="kz-drawer-header">
        <div class="kz-drawer-title-block">
          <span class="kz-drawer-title">{{ localeStore.dict.catalog.filterDrawerTitle }}</span>
          <span v-if="catalogStore.activeFiltersCount > 0" class="kz-active-badge">
            {{ catalogStore.activeFiltersCount }}
          </span>
        </div>

        <button type="button" class="kz-close-btn" aria-label="Close" @click="emit('close')">
          ✕
        </button>
      </div>

      <!-- Scrollable Dynamic Body -->
      <div class="kz-drawer-body">
        <DynamicFilterBody
          :hide-category-filter="hideCategoryFilter"
          :hide-brand-filter="hideBrandFilter"
          @filter-changed="emit('refresh')"
        />
      </div>

      <!-- Sticky Footer -->
      <div class="kz-drawer-footer">
        <button type="button" class="kz-reset-btn" @click="handleReset">
          {{ localeStore.dict.catalog.clearFilters }}
        </button>
        <button type="button" class="kz-apply-btn" @click="handleApply">
          {{ localeStore.dict.catalog.applyFilters }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kz-drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(18, 17, 16, 0.5);
  backdrop-filter: blur(4px);
  z-index: 1050;
}

.kz-drawer-panel {
  position: fixed;
  top: 0;
  bottom: 0;
  right: 0;
  left: auto;
  width: 100%;
  max-width: 440px;
  height: 100%;
  background: var(--kz-surface-white, #ffffff);
  border-inline-start: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.1));
  box-shadow: -10px 0 30px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  animation: slideIn 0.22s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

[dir='rtl'] .kz-drawer-panel {
  right: auto;
  left: 0;
  border-inline-start: none;
  border-inline-end: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.1));
  box-shadow: 10px 0 30px rgba(0, 0, 0, 0.15);
  animation: slideInRtl 0.22s ease-out;
}

@keyframes slideInRtl {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
}

.kz-drawer-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fdfcfb;
}

.kz-drawer-title-block {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.kz-drawer-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--kz-obsidian, #121110);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.kz-active-badge {
  font-family: monospace;
  font-size: 0.7rem;
  background: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
  padding: 0.15rem 0.4rem;
  font-weight: 700;
}

.kz-close-btn {
  background: transparent;
  border: none;
  font-size: 1.125rem;
  color: var(--kz-text-muted, #8c827a);
  cursor: pointer;
  padding: 0.25rem;
}

.kz-close-btn:hover {
  color: var(--kz-obsidian, #121110);
}

.kz-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.kz-drawer-footer {
  padding: 1.25rem 1.5rem;
  border-top: 1px solid var(--kz-border, #e5e0dc);
  display: flex;
  gap: 1rem;
  background: #fdfcfb;
}

.kz-reset-btn {
  flex: 1;
  padding: 0.875rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  text-transform: uppercase;
}

.kz-reset-btn:hover {
  background: var(--kz-surface-stone, #f5f2ed);
}

.kz-apply-btn {
  flex: 1.5;
  padding: 0.875rem;
  background: var(--kz-obsidian, #121110);
  border: 1px solid var(--kz-obsidian, #121110);
  border-radius: 0px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--kz-surface-white, #ffffff);
  cursor: pointer;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.kz-apply-btn:hover {
  background: var(--kz-gold, #c5a880);
  border-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
}
</style>
