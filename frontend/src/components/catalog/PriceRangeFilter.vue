<!--
  @component PriceRangeFilter
  @description Shared retail price selector combining 1-tap dynamic SAR price bracket chips
  derived from active catalog bounds with secondary custom Min/Max inputs.
-->

<script setup lang="ts">
import { computed } from 'vue'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import { buildDynamicPriceBrackets, type PriceBracket } from '@/utils/priceBrackets'

const props = defineProps<{
  minBound?: number
  maxBound?: number
  compact?: boolean
}>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()

const brackets = computed<PriceBracket[]>(() => {
  const minVal = props.minBound ?? catalogStore.facets?.priceBounds?.min ?? 0
  const maxVal = props.maxBound ?? catalogStore.facets?.priceBounds?.max ?? 0
  return buildDynamicPriceBrackets(minVal, maxVal)
})

function isBracketSelected(b: PriceBracket): boolean {
  return (
    catalogStore.activeFilters.minPrice === b.minPrice &&
    catalogStore.activeFilters.maxPrice === b.maxPrice
  )
}

function toggleBracket(b: PriceBracket) {
  if (isBracketSelected(b)) {
    catalogStore.setFilter('minPrice', null)
    catalogStore.setFilter('maxPrice', null)
  } else {
    catalogStore.setFilter('minPrice', b.minPrice)
    catalogStore.setFilter('maxPrice', b.maxPrice)
  }
  emit('change')
}

function onCustomInput(bound: 'minPrice' | 'maxPrice', event: Event) {
  const rawVal = (event.target as HTMLInputElement)?.value || ''
  const trimmed = rawVal.trim()
  const num = trimmed !== '' ? Number(trimmed) : null
  catalogStore.setFilter(bound, num !== null && !Number.isNaN(num) ? num : null)
  emit('change')
}
</script>

<template>
  <div class="kz-price-filter" :class="{ 'is-compact': compact }">
    <!-- Primary 1-Tap SAR Brackets -->
    <div v-if="brackets.length > 0" class="kz-price-brackets">
      <button
        v-for="bracket in brackets"
        :key="bracket.id"
        type="button"
        class="kz-bracket-chip"
        :class="{ 'is-selected': isBracketSelected(bracket) }"
        :aria-pressed="isBracketSelected(bracket)"
        @click="toggleBracket(bracket)"
      >
        {{ localeStore.localize(bracket.label) }}
      </button>
    </div>

    <!-- Secondary Custom Range Inputs -->
    <div class="kz-custom-price-wrap">
      <span class="kz-custom-caption">
        {{ localeStore.currentLocale === 'ar' ? 'أو حدد نطاقاً مخصصاً' : 'Custom Range' }}
      </span>
      <div class="kz-price-inputs">
        <input
          type="number"
          class="kz-input"
          :placeholder="minBound ? `${minBound}` : 'Min'"
          :value="catalogStore.activeFilters.minPrice ?? ''"
          @change="onCustomInput('minPrice', $event)"
        />
        <span class="kz-price-sep">–</span>
        <input
          type="number"
          class="kz-input"
          :placeholder="maxBound ? `${maxBound}` : 'Max'"
          :value="catalogStore.activeFilters.maxPrice ?? ''"
          @change="onCustomInput('maxPrice', $event)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.kz-price-filter {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.kz-price-brackets {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.45rem;
}

.kz-price-filter.is-compact .kz-price-brackets {
  grid-template-columns: 1fr;
}

.kz-bracket-chip {
  padding: 0.55rem 0.65rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  text-align: center;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.kz-bracket-chip:hover {
  border-color: var(--kz-obsidian, #121110);
  background: var(--kz-surface-stone, #f5f2ed);
}

.kz-bracket-chip.is-selected {
  background: var(--kz-obsidian, #121110);
  border-color: var(--kz-obsidian, #121110);
  color: var(--kz-surface-white, #ffffff);
  font-weight: 600;
}

.kz-custom-price-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.kz-custom-caption {
  font-size: 0.7rem;
  color: var(--kz-text-muted, #8c827a);
  font-weight: 500;
}

.kz-price-inputs {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.kz-input {
  width: 100%;
  min-width: 0;
  padding: 0.48rem 0.6rem;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  font-size: 0.8125rem;
  color: var(--kz-obsidian, #121110);
  background: var(--kz-surface-white, #ffffff);
}

.kz-input:focus {
  outline: none;
  border-color: var(--kz-gold, #c5a880);
}

.kz-price-sep {
  color: var(--kz-text-muted, #8c827a);
  flex-shrink: 0;
}
</style>
