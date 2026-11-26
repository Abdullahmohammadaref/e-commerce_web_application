<!--
  @component SearchModal
  @description Centered live search typeahead modal displaying matching products,
  category chips, brand labels, and direct keyboard navigation matching Stitch ea90ef48.
-->

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import type { Product, Category } from '@/types/catalog'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const router = useRouter()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()

const searchInputRef = ref<HTMLInputElement | null>(null)
const localQuery = ref<string>('')
let debounceTimer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  searchInputRef.value?.focus()
  document.addEventListener('keydown', handleGlobalKey)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleGlobalKey)
  if (debounceTimer) clearTimeout(debounceTimer)
})

function handleGlobalKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    emit('close')
  }
}

watch(localQuery, (val) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    catalogStore.searchTypeahead(val)
  }, 200)
})

function handleSubmit() {
  const q = localQuery.value.trim()
  if (!q) return
  emit('close')
  router.push(`/search?q=${encodeURIComponent(q)}`)
}

function handleSelectProduct(product: Product) {
  emit('close')
  router.push(`/products/${product.slug}`)
}

function handleSelectCategory(cat: Category) {
  emit('close')
  router.push(`/categories/${cat.slug}`)
}

function clearQuery() {
  localQuery.value = ''
  catalogStore.searchTypeahead('')
  searchInputRef.value?.focus()
}
</script>

<template>
  <div class="kz-search-overlay" @click.self="emit('close')">
    <div class="kz-search-modal">
      <!-- Search Input Header -->
      <div class="kz-search-header">
        <span class="kz-search-icon">🔍</span>
        <input
          ref="searchInputRef"
          v-model="localQuery"
          type="text"
          class="kz-search-input"
          :placeholder="
            localeStore.currentLocale === 'ar'
              ? 'ابحث عن اسم المنتج، قطر فتحة السقف، أو الماركة...'
              : 'Search products, cutout Ø, or brand...'
          "
          @keydown.enter="handleSubmit"
        />
        <button v-if="localQuery" class="kz-clear-btn" @click="clearQuery">✕</button>
        <button class="kz-close-btn" @click="emit('close')">
          {{ localeStore.currentLocale === 'ar' ? 'إغلاق' : 'ESC' }}
        </button>
      </div>

      <!-- Live Typeahead Results Body -->
      <div class="kz-search-body">
        <!-- LEFT COLUMN: Categories & Suggestions -->
        <div class="kz-search-col kz-search-col--left">
          <span class="kz-col-label">
            {{ localeStore.currentLocale === 'ar' ? 'الأقسام المقترحة' : 'Suggested Categories' }}
          </span>

          <div v-if="catalogStore.searchResults.categories.length > 0" class="kz-cat-chips">
            <button
              v-for="cat in catalogStore.searchResults.categories"
              :key="cat._id"
              class="kz-cat-chip"
              @click="handleSelectCategory(cat)"
            >
              <span class="kz-cat-chip-arrow">↳</span>
              <span>{{ localeStore.localize(cat?.name, 'Category') }}</span>
            </button>
          </div>

          <div v-else class="kz-no-cats">
            <p>
              {{
                localeStore.currentLocale === 'ar'
                  ? 'جرّب البحث عن: سبوت لايت، مسار مغناطيسي، إنارة خارجية'
                  : 'Try searching: Downlights, Magnetic tracks, Outdoor'
              }}
            </p>
          </div>
        </div>

        <!-- RIGHT COLUMN: Matching Products -->
        <div class="kz-search-col kz-search-col--right">
          <div class="kz-results-header">
            <span class="kz-col-label">
              {{ localeStore.currentLocale === 'ar' ? 'نتائج المنتجات' : 'Matching Products' }}
              ({{ catalogStore.searchResults.products.length }})
            </span>

            <button
              v-if="catalogStore.searchResults.products.length > 0"
              class="kz-view-all-btn"
              @click="handleSubmit"
            >
              {{ localeStore.currentLocale === 'ar' ? 'عرض كل النتائج' : 'View All Results' }} →
            </button>
          </div>

          <div v-if="catalogStore.searchResults.products.length > 0" class="kz-product-list">
            <div
              v-for="prod in catalogStore.searchResults.products"
              :key="prod._id"
              class="kz-product-row"
              @click="handleSelectProduct(prod)"
            >
              <div class="kz-product-media">
                <img
                  :src="
                    prod.thumbnail ||
                    prod.image ||
                    'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=200&q=80'
                  "
                  :alt="localeStore.localize(prod?.name, 'Product')"
                />
              </div>

              <div class="kz-product-details">
                <span class="kz-product-title">{{
                  localeStore.localize(prod?.name, 'Product')
                }}</span>
                <div class="kz-product-badges">
                  <span
                    v-if="typeof prod.brand === 'object' && prod.brand !== null"
                    class="kz-badge"
                  >
                    {{ localeStore.localize(prod.brand.name, '') }}
                  </span>
                  <span
                    v-if="typeof prod.category === 'object' && prod.category !== null"
                    class="kz-badge"
                  >
                    {{ localeStore.localize(prod.category.name, '') }}
                  </span>
                </div>
              </div>

              <div class="kz-product-pricing">
                <span class="kz-price-val">{{ prod.basePrice }} SAR</span>
                <span class="kz-price-vat">{{
                  localeStore.currentLocale === 'ar' ? 'شامل الضريبة' : 'Inc. VAT'
                }}</span>
              </div>
            </div>
          </div>

          <div v-else-if="localQuery.trim().length > 1" class="kz-empty-state">
            <p>
              {{
                localeStore.currentLocale === 'ar'
                  ? 'لم يتم العثور على منتجات مطابقة لهذا البحث.'
                  : 'No matching products found for this search.'
              }}
            </p>
          </div>
          <div v-else class="kz-empty-hint">
            <p>
              {{
                localeStore.currentLocale === 'ar'
                  ? 'اكتب كلمتين أو أكثر لبدء البحث الفوري'
                  : 'Type at least 2 characters to trigger live search'
              }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kz-search-overlay {
  position: fixed;
  inset: 0;
  background: rgba(18, 17, 16, 0.6);
  backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 10vh;
}

.kz-search-modal {
  width: 90%;
  max-width: 900px;
  background: var(--kz-color-surface-white);
  border: 1px solid var(--kz-color-border-hairline);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
}

.kz-search-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--kz-color-border-hairline);
  background: #fdfcfb;
}

.kz-search-icon {
  font-size: 1.25rem;
  opacity: 0.6;
}

.kz-search-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  font-family: var(--kz-font-sans);
  font-size: 1.125rem;
  color: var(--kz-color-text-primary);
  outline: none;
}

.kz-clear-btn {
  background: transparent;
  border: none;
  color: var(--kz-color-text-muted);
  cursor: pointer;
  padding: 0.25rem 0.5rem;
}

.kz-close-btn {
  background: transparent;
  border: 1px solid var(--kz-color-border-hairline);
  font-family: var(--kz-font-mono);
  font-size: 0.75rem;
  padding: 0.35rem 0.75rem;
  color: var(--kz-color-text-muted);
  cursor: pointer;
  border-radius: var(--kz-radius-none);
}

.kz-close-btn:hover {
  background: var(--kz-color-obsidian);
  color: var(--kz-color-surface-white);
}

.kz-search-body {
  display: grid;
  grid-template-columns: 280px 1fr;
  min-height: 380px;
  max-height: 520px;
  overflow: hidden;
}

.kz-search-col {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.kz-search-col--left {
  background: #faf8f5;
  border-inline-end: 1px solid var(--kz-color-border-hairline);
}

.kz-col-label {
  font-family: var(--kz-font-sans);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--kz-color-text-muted);
  margin-bottom: 0.75rem;
}

.kz-cat-chips {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.kz-cat-chip {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: var(--kz-color-surface-white);
  border: 1px solid var(--kz-color-border-hairline);
  border-radius: var(--kz-radius-none);
  text-align: start;
  font-family: var(--kz-font-sans);
  font-size: 0.8125rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.kz-cat-chip:hover {
  border-color: var(--kz-color-gold);
  color: var(--kz-color-gold);
}

.kz-cat-chip-arrow {
  color: var(--kz-color-gold);
}

.kz-no-cats,
.kz-empty-hint {
  font-size: 0.8125rem;
  color: var(--kz-color-text-muted);
  line-height: 1.5;
}

.kz-results-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.kz-view-all-btn {
  background: transparent;
  border: none;
  font-family: var(--kz-font-sans);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--kz-color-gold);
  cursor: pointer;
}

.kz-view-all-btn:hover {
  text-decoration: underline;
}

.kz-product-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.kz-product-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem;
  border: 1px solid var(--kz-color-border-hairline);
  background: var(--kz-color-surface-white);
  cursor: pointer;
  transition: all 0.2s ease;
}

.kz-product-row:hover {
  border-color: var(--kz-color-gold);
  background: #fdfcfb;
}

.kz-product-media {
  width: 50px;
  height: 50px;
  background: #f8f6f3;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.kz-product-media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.kz-product-details {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.kz-product-title {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--kz-color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kz-product-badges {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.kz-badge {
  font-family: var(--kz-font-mono);
  font-size: 0.625rem;
  padding: 0.15rem 0.35rem;
  background: #f0ebe7;
  color: var(--kz-color-text-primary);
}

.kz-product-pricing {
  text-align: end;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  flex-shrink: 0;
}

.kz-price-val {
  font-family: var(--kz-font-mono);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--kz-color-text-primary);
}

.kz-price-vat {
  font-size: 0.625rem;
  color: var(--kz-color-text-muted);
}

.kz-empty-state {
  padding: 2rem;
  text-align: center;
  color: var(--kz-color-text-muted);
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .kz-search-overlay {
    padding: 1rem 0.75rem;
    align-items: flex-start;
  }

  .kz-search-modal {
    width: 100%;
    max-height: calc(100vh - 2rem);
  }

  .kz-search-header {
    gap: 0.55rem;
    padding: 0.9rem 1rem;
  }

  .kz-search-input {
    font-size: 0.95rem;
  }

  .kz-search-body {
    grid-template-columns: 1fr;
    min-height: 0;
    max-height: none;
    overflow-y: auto;
  }

  .kz-search-col--left {
    border-inline-end: none;
    border-bottom: 1px solid var(--kz-color-border-hairline);
    overflow-y: visible;
  }

  .kz-search-col--right {
    overflow-y: visible;
  }
}
</style>
