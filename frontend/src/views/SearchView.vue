<!--
  @view SearchView
  @description Search results view matching Stitch c33168e2 (matches found)
  and Stitch 2f0ef318 (zero-results recovery state with suggested tags).
-->

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import ItemsGrid from '@/components/ItemsGrid.vue'
import FiltersDrawer from '@/components/catalog/FiltersDrawer.vue'

const route = useRoute()
const router = useRouter()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()

const queryInput = ref<string>('')

const currentQuery = computed(() => (route.query.q || '') as string)

const suggestedTags = [
  { ar: 'سبوت لايت مضاد للتوهج', en: 'Anti-Glare Downlights' },
  { ar: 'مسارات مغناطيسية 48V', en: 'Magnetic Tracks 48V' },
  { ar: '3000K أبيض دافئ', en: '3000K Warm White' },
  { ar: 'سبوت لايت بدون إطار', en: 'Trimless Spots' },
  { ar: 'إنارة حدائق خارجية', en: 'Outdoor Garden Lighting' },
]

const siteOrigin = typeof window !== 'undefined' ? window.location.origin : ''

useHead({
  title: computed(() =>
    currentQuery.value
      ? `${localeStore.dict.catalog.searchTitle}: "${currentQuery.value}" | Karizma`
      : `${localeStore.dict.catalog.searchTitle} | Karizma`,
  ),
  meta: [
    {
      name: 'description',
      content: computed(() =>
        localeStore.currentLocale === 'ar'
          ? 'ابحث في تشكيلة متجر كاريزما للإضاءة والسبوت لايت والمفاتيح الكهربائية.'
          : 'Search Karizma Middle East lighting, tracks, downlights, and electrical products.',
      ),
    },
    {
      name: 'robots',
      content: 'noindex, follow',
    },
  ],
  link: [
    {
      rel: 'canonical',
      href: computed(() => (siteOrigin ? `${siteOrigin}/search` : '/search')),
    },
  ],
})

onMounted(() => {
  queryInput.value = currentQuery.value
  executeSearch()
})

watch(
  () => route.query.q,
  (newQ) => {
    queryInput.value = (newQ || '') as string
    executeSearch()
  },
)

function executeSearch() {
  if (currentQuery.value) {
    catalogStore.fetchProducts({ search: currentQuery.value, page: 1 })
  } else {
    catalogStore.fetchProducts({ page: 1 })
  }
}

function handleSearchSubmit() {
  const q = queryInput.value.trim()
  router.push({ path: '/search', query: q ? { q } : {} })
}

function applySuggestedTag(tag: { ar: string; en: string }) {
  const val = localeStore.localize(tag)
  queryInput.value = val
  router.push({ path: '/search', query: { q: val } })
}
</script>

<template>
  <main class="kz-search-view">
    <!-- Search Bar Banner -->
    <section class="kz-search-hero">
      <div class="kz-container">
        <h1 class="kz-search-title">{{ localeStore.dict.catalog.searchTitle }}</h1>

        <form class="kz-search-form" @submit.prevent="handleSearchSubmit">
          <input
            v-model="queryInput"
            type="search"
            class="kz-search-input"
            :placeholder="localeStore.dict.catalog.searchPlaceholder"
          />
          <button type="submit" class="kz-search-btn">
            {{ localeStore.dict.catalog.searchTitle }}
          </button>
        </form>
      </div>
    </section>

    <!-- Results Section -->
    <section class="kz-search-content">
      <div class="kz-container">
        <!-- Results Found State -->
        <div
          v-if="catalogStore.products.length > 0 || catalogStore.isLoading"
          class="kz-results-pane"
        >
          <div class="kz-results-bar">
            <span class="kz-results-heading">
              <span v-if="currentQuery">
                {{ localeStore.currentLocale === 'ar' ? 'نتائج البحث عن:' : 'Search results for:' }}
                <strong class="kz-query-highlight">"{{ currentQuery }}"</strong>
              </span>
              <span v-else>
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'جميع المنتجات المتوفرة'
                    : 'All available products'
                }}
              </span>
              ({{ catalogStore.totalProducts }})
            </span>

            <button class="kz-filter-trigger-btn" @click="catalogStore.toggleFilterDrawer(true)">
              ⚙ {{ localeStore.dict.catalog.allFilters }}
            </button>
          </div>

          <ItemsGrid
            :items="catalogStore.products"
            :is-loading="catalogStore.isLoading"
            content-type="product"
          />
        </div>

        <!-- No Results Fallback State (Stitch 2f0ef318) -->
        <div v-else class="kz-zero-results">
          <div class="kz-zero-icon">🔍</div>
          <h2 class="kz-zero-title">
            {{
              localeStore.currentLocale === 'ar'
                ? 'لم نتمكن من العثور على نتائج تطابق بحثك'
                : 'No matching products found'
            }}
            <span v-if="currentQuery">"{{ currentQuery }}"</span>
          </h2>
          <p class="kz-zero-desc">
            {{ localeStore.dict.catalog.noProductsHint }}
          </p>

          <!-- Recovery Tags -->
          <div class="kz-recovery-tags">
            <span class="kz-recovery-label">
              {{ localeStore.currentLocale === 'ar' ? 'عمليات بحث مقترحة:' : 'Popular searches:' }}
            </span>
            <div class="kz-tag-buttons">
              <button
                v-for="tag in suggestedTags"
                :key="tag.en"
                class="kz-recovery-tag"
                @click="applySuggestedTag(tag)"
              >
                {{ localeStore.localize(tag) }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <FiltersDrawer
      v-if="catalogStore.isFilterDrawerOpen"
      @close="catalogStore.toggleFilterDrawer(false)"
      @apply="executeSearch"
    />
  </main>
</template>

<style scoped>
.kz-search-view {
  min-height: 80vh;
  background: var(--kz-color-canvas-bg, #fcfbf9);
  padding-bottom: 5rem;
}

.kz-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.kz-search-hero {
  background: var(--kz-color-surface-white);
  padding: 2.5rem 0;
  border-bottom: 1px solid var(--kz-color-border-hairline);
}

.kz-search-title {
  font-family: var(--kz-font-serif);
  font-size: 2rem;
  margin-bottom: 1.25rem;
  color: var(--kz-color-text-primary);
}

.kz-search-form {
  display: flex;
  max-width: 700px;
  gap: 0.5rem;
}

.kz-search-input {
  flex: 1;
  padding: 0.85rem 1.25rem;
  border: 1px solid var(--kz-color-border-hairline);
  border-radius: var(--kz-radius-none);
  font-family: var(--kz-font-sans);
  font-size: 1rem;
  outline: none;
}

.kz-search-input:focus {
  border-color: var(--kz-color-gold);
}

.kz-search-btn {
  padding: 0.85rem 1.75rem;
  background: var(--kz-color-obsidian);
  color: var(--kz-color-surface-white);
  border: none;
  border-radius: var(--kz-radius-none);
  font-family: var(--kz-font-sans);
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  cursor: pointer;
}

.kz-search-btn:hover {
  background: var(--kz-color-gold);
  color: var(--kz-color-obsidian);
}

.kz-search-content {
  padding-top: 2.5rem;
}

.kz-results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--kz-color-border-hairline);
}

.kz-results-heading {
  font-size: 1rem;
  color: var(--kz-color-text-primary);
}

.kz-query-highlight {
  color: var(--kz-color-gold);
}

.kz-filter-trigger-btn {
  padding: 0.5rem 1rem;
  background: var(--kz-color-surface-white);
  border: 1px solid var(--kz-color-border-hairline);
  border-radius: var(--kz-radius-none);
  font-family: var(--kz-font-sans);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  text-transform: uppercase;
}

/* Zero Results Recovery */
.kz-zero-results {
  padding: 4rem 2rem;
  background: var(--kz-color-surface-white);
  border: 1px solid var(--kz-color-border-hairline);
  text-align: center;
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.kz-zero-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.4;
}

.kz-zero-title {
  font-family: var(--kz-font-serif);
  font-size: 1.5rem;
  margin-bottom: 0.75rem;
  color: var(--kz-color-text-primary);
}

.kz-zero-desc {
  font-size: 0.875rem;
  color: var(--kz-color-text-muted);
  max-width: 500px;
  margin-bottom: 2rem;
}

.kz-recovery-tags {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.kz-recovery-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--kz-color-text-muted);
}

.kz-tag-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
}

.kz-recovery-tag {
  padding: 0.5rem 1rem;
  background: #faf8f5;
  border: 1px solid var(--kz-color-border-hairline);
  border-radius: var(--kz-radius-none);
  font-family: var(--kz-font-sans);
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.kz-recovery-tag:hover {
  border-color: var(--kz-color-gold);
  color: var(--kz-color-gold);
}
</style>
