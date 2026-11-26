<!--
  @component DynamicFilterBody
  @description Shared two-tier filter body used identically by Desktop FiltersDrawer and MobileFiltersModal.
  Tier 1 renders pinned global filters (Category Tree, Brand, Price, Finish, In Stock).
  Tier 2 renders category-intersected dynamic specifications cleanly without jumps.
-->

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import TriStateCategoryTree from './TriStateCategoryTree.vue'
import PriceRangeFilter from './PriceRangeFilter.vue'
import type { DynamicFacetGroup } from '@/types/catalog'

const props = defineProps<{
  hideCategoryFilter?: boolean
  hideBrandFilter?: boolean
}>()

const emit = defineEmits<{
  (e: 'filter-changed'): void
}>()

const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()

const expandedOptionGroups = ref<Set<string>>(new Set())
const collapsedSpecGroups = ref<Set<string>>(new Set())

const facets = computed(() => catalogStore.facets)
const specGroups = computed(() => catalogStore.stableSpecGroups)

function isGroupExpanded(code: string): boolean {
  return expandedOptionGroups.value.has(code)
}

function toggleGroupShowMore(code: string) {
  const next = new Set(expandedOptionGroups.value)
  if (next.has(code)) next.delete(code)
  else next.add(code)
  expandedOptionGroups.value = next
}

function isSpecGroupCollapsed(group: DynamicFacetGroup, index: number): boolean {
  if (collapsedSpecGroups.value.has(group.code)) return true
  if (index >= 6 || group.showCollapsed) {
    // Auto-keep open only if user already picked values inside this group
    const active = catalogStore.activeFilters.specs[group.code]
    const hasSelection = Boolean(
      active &&
      ((active.values && active.values.length > 0) ||
        active.min !== undefined ||
        active.max !== undefined),
    )
    return !hasSelection && !expandedOptionGroups.value.has(`accord_${group.code}`)
  }
  return false
}

function toggleSpecAccordion(code: string) {
  const key = `accord_${code}`
  const nextExpanded = new Set(expandedOptionGroups.value)
  if (nextExpanded.has(key)) nextExpanded.delete(key)
  else nextExpanded.add(key)
  expandedOptionGroups.value = nextExpanded
}

function updateCategorySelection(ids: string[]) {
  catalogStore.setFilter('categories', ids)
  emit('filter-changed')
}

function toggleBrand(brandSlugOrId: string) {
  const cur = [...catalogStore.activeFilters.brands]
  const idx = cur.indexOf(brandSlugOrId)
  if (idx > -1) cur.splice(idx, 1)
  else cur.push(brandSlugOrId)
  catalogStore.setFilter('brands', cur)
  emit('filter-changed')
}

function toggleFinish(val: string) {
  const cur = [...catalogStore.activeFilters.finish]
  const idx = cur.indexOf(val)
  if (idx > -1) cur.splice(idx, 1)
  else cur.push(val)
  catalogStore.setFilter('finish', cur)
  emit('filter-changed')
}

function resolveGroupUnit(group: DynamicFacetGroup): string {
  if (!group.unit) return ''
  if (typeof group.unit === 'string') return group.unit.trim()
  return localeStore.localize(group.unit, '').trim()
}

function showUnitInHeader(group: DynamicFacetGroup): string {
  if (group.widget !== 'range') return ''
  const unitText = resolveGroupUnit(group)
  if (!unitText) return ''
  const groupTitle = localeStore.localize(group.label, group.code)
  return groupTitle.toLowerCase().includes(unitText.toLowerCase()) ? '' : unitText
}

function formatSpecOptionLabel(
  group: DynamicFacetGroup,
  opt: { value: string; label?: { ar?: string; en?: string } },
): string {
  if (group.type === 'boolean') {
    const isAr = localeStore.currentLocale === 'ar'
    if (opt.value === 'true') {
      const enVal = opt.label?.en?.trim()
      return enVal && enVal.toLowerCase() !== 'true'
        ? localeStore.localize(opt.label, isAr ? 'نعم' : 'Yes')
        : isAr
          ? 'نعم'
          : 'Yes'
    }
    if (opt.value === 'false') {
      const enVal = opt.label?.en?.trim()
      return enVal && enVal.toLowerCase() !== 'false'
        ? localeStore.localize(opt.label, isAr ? 'لا' : 'No')
        : isAr
          ? 'لا'
          : 'No'
    }
  }

  const base = localeStore.localize(opt.label, opt.value)
  const unitText = resolveGroupUnit(group)
  if (
    unitText &&
    (group.type === 'number' || !Number.isNaN(Number(base))) &&
    !base.toLowerCase().includes(unitText.toLowerCase())
  ) {
    const tightUnits = ['°', '%']
    return tightUnits.includes(unitText) ? `${base}${unitText}` : `${base} ${unitText}`
  }
  return base
}

function isSpecValueSelected(code: string, val: string): boolean {
  const sel = catalogStore.activeFilters.specs[code]
  if (code === 'ugr' && sel?.max !== undefined && sel?.max !== null) {
    return String(sel.max) === val || (sel.values || []).includes(val)
  }
  return (sel?.values || []).includes(val)
}

function toggleSpecValue(group: DynamicFacetGroup, val: string) {
  const cur = catalogStore.activeFilters.specs[group.code] || {}

  if (group.code === 'ugr' && group.widget !== 'range') {
    const isAlready = String(cur.max ?? '') === val || (cur.values || []).includes(val)
    if (isAlready) {
      catalogStore.setSpecFilter('ugr', null)
    } else {
      catalogStore.setSpecFilter('ugr', { max: Number(val), values: [val] })
    }
    emit('filter-changed')
    return
  }

  const nextVals = [...(cur.values || [])]
  const idx = nextVals.indexOf(val)
  if (idx > -1) nextVals.splice(idx, 1)
  else nextVals.push(val)

  if (nextVals.length === 0) {
    catalogStore.setSpecFilter(group.code, null)
  } else {
    catalogStore.setSpecFilter(group.code, { ...cur, values: nextVals })
  }
  emit('filter-changed')
}

function onSpecRangeInput(code: string, bound: 'min' | 'max', event: Event) {
  const rawVal = (event.target as HTMLInputElement)?.value || ''
  const cur = catalogStore.activeFilters.specs[code] || {}
  const num = rawVal.trim() !== '' ? Number(rawVal) : null
  const next = {
    ...cur,
    [bound]: num !== null && !Number.isNaN(num) ? num : null,
  }
  catalogStore.setSpecFilter(code, next)
  emit('filter-changed')
}
</script>

<template>
  <div class="kz-filter-sections">
    <!-- ==================== TIER 1: UNIVERSAL GLOBAL FILTERS ==================== -->

    <!-- 1. Unified Tri-State Categories Tree -->
    <div
      v-if="!hideCategoryFilter && facets?.categories && facets.categories.length > 0"
      class="kz-facet-group"
    >
      <span class="kz-facet-label">{{ localeStore.dict.catalog.categories }}</span>
      <TriStateCategoryTree
        :nodes="facets.categories"
        :selected-ids="catalogStore.activeFilters.categories"
        @update:selected-ids="updateCategorySelection"
      />
    </div>

    <!-- 2. Brands (Omitted on /brands/:brandSlug) -->
    <div
      v-if="!hideBrandFilter && facets?.brands && facets.brands.length > 0"
      class="kz-facet-group"
    >
      <span class="kz-facet-label">{{ localeStore.dict.catalog.brands }}</span>
      <div class="kz-check-list">
        <label
          v-for="brand in isGroupExpanded('brands') ? facets.brands : facets.brands.slice(0, 6)"
          :key="brand._id"
          class="kz-check-row"
        >
          <input
            type="checkbox"
            class="kz-checkbox"
            :checked="catalogStore.activeFilters.brands.includes(brand.slug) || brand.selected"
            @change="toggleBrand(brand.slug)"
          />
          <span class="kz-check-name">{{ localeStore.localize(brand.name, '') }}</span>
          <span class="kz-count-badge">({{ brand.count }})</span>
        </label>
      </div>
      <button
        v-if="facets.brands.length > 6"
        type="button"
        class="kz-show-more-btn"
        @click="toggleGroupShowMore('brands')"
      >
        {{
          isGroupExpanded('brands')
            ? localeStore.dict.catalog.showLess
            : localeStore.dict.catalog.showMore
        }}
      </button>
    </div>

    <!-- 3. Price Range (SAR): Clickable Brackets + Secondary Custom Min/Max -->
    <div class="kz-facet-group">
      <span class="kz-facet-label">{{ localeStore.dict.catalog.priceRange }}</span>
      <PriceRangeFilter
        :min-bound="facets?.priceBounds?.min"
        :max-bound="facets?.priceBounds?.max"
        @change="emit('filter-changed')"
      />
    </div>

    <!-- 4. Color / Finish (Global Shared Swatch Facet) -->
    <div v-if="facets?.finishFacet && facets.finishFacet.values.length > 0" class="kz-facet-group">
      <span class="kz-facet-label">{{ localeStore.dict.catalog.finish }}</span>
      <div class="kz-finishes-list">
        <button
          v-for="opt in facets.finishFacet.values"
          :key="opt.value"
          type="button"
          class="kz-finish-row"
          :class="{ 'is-selected': catalogStore.activeFilters.finish.includes(opt.value) }"
          @click="toggleFinish(opt.value)"
        >
          <span class="kz-finish-swatch" :style="{ backgroundColor: opt.colorHex || '#e5e0dc' }" />
          <span class="kz-finish-name">{{ localeStore.localize(opt.label, opt.value) }}</span>
          <span class="kz-count-badge">({{ opt.count }})</span>
        </button>
      </div>
    </div>

    <!-- ==================== TIER 2: CATEGORY-SCOPED TECHNICAL SPECS ==================== -->
    <div
      v-if="facets && facets.specVisibility?.mode !== 'hint' && specGroups.length > 0"
      class="kz-specs-divider"
    >
      <span class="kz-specs-heading">
        {{ localeStore.dict.catalog.specsSectionTitle }}
      </span>

      <!-- Rendered dynamically from backend AttributeDefinition & intersected templates -->
      <div class="kz-dynamic-specs-list">
        <div
          v-for="(group, gIdx) in specGroups"
          :key="group.code"
          class="kz-facet-group kz-spec-group"
        >
          <div class="kz-spec-group-header">
            <span class="kz-facet-label">
              {{ localeStore.localize(group.label, group.code) }}
              <span v-if="showUnitInHeader(group)" class="kz-unit-hint">
                ({{ showUnitInHeader(group) }})
              </span>
            </span>
            <button
              v-if="gIdx >= 6 || group.showCollapsed"
              type="button"
              class="kz-accord-btn"
              @click="toggleSpecAccordion(group.code)"
            >
              {{ isSpecGroupCollapsed(group, gIdx) ? '+' : '−' }}
            </button>
          </div>

          <template v-if="!isSpecGroupCollapsed(group, gIdx)">
            <!-- Numeric Range Widget -->
            <div v-if="group.widget === 'range'" class="kz-price-inputs">
              <input
                type="number"
                class="kz-input"
                :placeholder="group.rangeBounds ? `${group.rangeBounds.min}` : 'Min'"
                :value="catalogStore.activeFilters.specs[group.code]?.min ?? ''"
                @change="onSpecRangeInput(group.code, 'min', $event)"
              />
              <span class="kz-price-sep">–</span>
              <input
                type="number"
                class="kz-input"
                :placeholder="group.rangeBounds ? `${group.rangeBounds.max}` : 'Max'"
                :value="catalogStore.activeFilters.specs[group.code]?.max ?? ''"
                @change="onSpecRangeInput(group.code, 'max', $event)"
              />
            </div>

            <!-- Swatch Color Tile Widget (matches Tier 1 Finish style) -->
            <div v-else-if="group.widget === 'swatch'" class="kz-finishes-list">
              <button
                v-for="opt in isGroupExpanded(group.code) ? group.values : group.values.slice(0, 6)"
                :key="opt.value"
                type="button"
                class="kz-finish-row"
                :class="{ 'is-selected': isSpecValueSelected(group.code, opt.value) }"
                @click="toggleSpecValue(group, opt.value)"
              >
                <span
                  class="kz-finish-swatch"
                  :style="{ backgroundColor: opt.colorHex || '#e5e0dc' }"
                />
                <span class="kz-finish-name">{{ formatSpecOptionLabel(group, opt) }}</span>
                <span class="kz-count-badge">({{ opt.count }})</span>
              </button>

              <button
                v-if="group.values.length > 6"
                type="button"
                class="kz-show-more-btn"
                @click="toggleGroupShowMore(group.code)"
              >
                {{
                  isGroupExpanded(group.code)
                    ? localeStore.dict.catalog.showLess
                    : localeStore.dict.catalog.showMore
                }}
              </button>
            </div>

            <!-- Segmented / Pill Toggle Widget (ideal for boolean Yes/No) -->
            <div
              v-else-if="group.widget === 'toggle'"
              class="kz-toggle-group"
              :class="{ 'is-binary': group.values.length <= 2 }"
            >
              <button
                v-for="opt in isGroupExpanded(group.code) ? group.values : group.values.slice(0, 6)"
                :key="opt.value"
                type="button"
                role="switch"
                :aria-checked="isSpecValueSelected(group.code, opt.value)"
                class="kz-toggle-pill"
                :class="{ 'is-selected': isSpecValueSelected(group.code, opt.value) }"
                @click="toggleSpecValue(group, opt.value)"
              >
                <span class="kz-toggle-label">{{ formatSpecOptionLabel(group, opt) }}</span>
                <span class="kz-toggle-count">({{ opt.count }})</span>
              </button>

              <button
                v-if="group.values.length > 6"
                type="button"
                class="kz-show-more-btn"
                @click="toggleGroupShowMore(group.code)"
              >
                {{
                  isGroupExpanded(group.code)
                    ? localeStore.dict.catalog.showLess
                    : localeStore.dict.catalog.showMore
                }}
              </button>
            </div>

            <!-- Standard Checkbox Options List (max 6 visible + Show More) -->
            <div v-else class="kz-check-list">
              <label
                v-for="opt in isGroupExpanded(group.code) ? group.values : group.values.slice(0, 6)"
                :key="opt.value"
                class="kz-check-row"
              >
                <input
                  type="checkbox"
                  class="kz-checkbox"
                  :checked="isSpecValueSelected(group.code, opt.value)"
                  @change="toggleSpecValue(group, opt.value)"
                />
                <span
                  v-if="opt.colorHex"
                  class="kz-mini-swatch"
                  :style="{ backgroundColor: opt.colorHex }"
                />
                <span class="kz-check-name">{{ formatSpecOptionLabel(group, opt) }}</span>
                <span class="kz-count-badge">({{ opt.count }})</span>
              </label>

              <button
                v-if="group.values.length > 6"
                type="button"
                class="kz-show-more-btn"
                @click="toggleGroupShowMore(group.code)"
              >
                {{
                  isGroupExpanded(group.code)
                    ? localeStore.dict.catalog.showLess
                    : localeStore.dict.catalog.showMore
                }}
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kz-filter-sections {
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
}

.kz-facet-group {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.kz-facet-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--kz-obsidian, #121110);
}

.kz-unit-hint {
  font-weight: 500;
  text-transform: none;
  letter-spacing: 0;
  color: var(--kz-text-muted, #8c827a);
  margin-inline-start: 0.25rem;
}

.kz-toggle-group {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.kz-toggle-group.is-binary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.45rem;
}

.kz-toggle-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.14));
  border-radius: 0px;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-obsidian, #121110);
  font-size: 0.8125rem;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.kz-toggle-pill:hover {
  border-color: var(--kz-obsidian, #121110);
}

.kz-toggle-pill.is-selected {
  background: var(--kz-obsidian, #121110);
  border-color: var(--kz-obsidian, #121110);
  color: #ffffff;
  font-weight: 600;
}

.kz-toggle-count {
  font-size: 0.72rem;
  font-family: monospace;
  opacity: 0.72;
}

.kz-check-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.kz-check-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8125rem;
  color: var(--kz-text-primary, #121110);
  cursor: pointer;
  padding: 0.2rem 0;
}

.kz-checkbox {
  width: 15px;
  height: 15px;
  accent-color: var(--kz-obsidian, #121110);
  border-radius: 0px;
  cursor: pointer;
  flex-shrink: 0;
}

.kz-check-name {
  flex: 1;
  line-height: 1.35;
}

.kz-stock-label {
  font-weight: 600;
}

.kz-count-badge {
  font-size: 0.72rem;
  color: var(--kz-text-muted, #8c827a);
  font-family: monospace;
}

.kz-show-more-btn {
  align-self: flex-start;
  background: transparent;
  border: none;
  padding: 0.15rem 0;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--kz-gold, #c5a880);
  cursor: pointer;
  text-decoration: underline;
}

.kz-price-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.kz-input {
  flex: 1;
  min-width: 0;
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  background: var(--kz-surface-white, #ffffff);
  font-size: 0.8125rem;
  color: var(--kz-obsidian, #121110);
  outline: none;
}

.kz-input:focus {
  border-color: var(--kz-gold, #c5a880);
}

.kz-price-sep {
  color: var(--kz-text-muted, #8c827a);
}

.kz-finishes-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.kz-finish-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.45rem 0.65rem;
  border: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.12));
  border-radius: 0px;
  background: var(--kz-surface-white, #ffffff);
  font-size: 0.8125rem;
  text-align: start;
  cursor: pointer;
  transition: border-color 0.15s ease;
}

.kz-finish-row:hover {
  border-color: var(--kz-obsidian, #121110);
}

.kz-finish-row.is-selected {
  border-color: var(--kz-obsidian, #121110);
  background: var(--kz-surface-stone, #f5f2ed);
  font-weight: 600;
}

.kz-finish-swatch,
.kz-mini-swatch {
  width: 14px;
  height: 14px;
  border: 1px solid rgba(18, 17, 16, 0.25);
  border-radius: 0px;
  flex-shrink: 0;
}

.kz-finish-name {
  flex: 1;
  color: var(--kz-obsidian, #121110);
}

.kz-specs-divider {
  border-top: 1px solid var(--kz-border, #e5e0dc);
  padding-top: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.kz-specs-heading {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--kz-gold-hover, #b8986d);
}

.kz-dynamic-specs-list {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.kz-spec-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kz-accord-btn {
  width: 20px;
  height: 20px;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  background: var(--kz-surface-stone, #f5f2ed);
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  font-size: 0.8rem;
  line-height: 1;
}
</style>
