<!--
  @component ItemsGrid
  @description Responsive CSS grid container (4-col desktop, 2-col tablet, 1-col mobile)
  with 1px hairline framing, loading skeletons, and empty state fallback.
-->

<script setup lang="ts">
import ItemCard from '@/components/ItemCard.vue'
import { useLocaleStore } from '@/stores/localeStore'

defineProps<{
  items: any[]
  contentType?: 'product' | 'category' | 'brand'
  isLoading?: boolean
}>()

defineEmits<{
  (e: 'quickAdd', item: any): void
}>()

const localeStore = useLocaleStore()
</script>

<template>
  <div class="kz-items-grid-wrapper">
    <!-- Loading Skeleton Grid -->
    <div v-if="isLoading" class="kz-items-grid kz-items-grid--loading">
      <div v-for="n in 8" :key="n" class="kz-skeleton-card">
        <div class="kz-skeleton-media" />
        <div class="kz-skeleton-body">
          <div class="kz-skeleton-line kz-skeleton-line--short" />
          <div class="kz-skeleton-line" />
          <div class="kz-skeleton-line kz-skeleton-line--half" />
        </div>
      </div>
    </div>

    <!-- Active Products Grid -->
    <div v-else-if="items && items.length > 0" class="kz-items-grid">
      <ItemCard
        v-for="item in items"
        :key="item._id"
        :item="item"
        :content-type="contentType || 'product'"
        @quick-add="$emit('quickAdd', $event)"
      />
    </div>

    <!-- Empty State Fallback -->
    <div v-else class="kz-grid-empty">
      <div class="kz-empty-symbol">💡</div>
      <h4 class="kz-empty-title">
        {{ localeStore.currentLocale === 'ar' ? 'لا توجد منتجات مطابقة' : 'No products found' }}
      </h4>
      <p class="kz-empty-text">
        {{
          localeStore.currentLocale === 'ar'
            ? 'جرّب تعديل الفلاتر أو البحث بكلمات عامة'
            : 'Try adjusting your filters or resetting selections'
        }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.kz-items-grid-wrapper {
  width: 100%;
}

.kz-items-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
}

@media (max-width: 1100px) {
  .kz-items-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .kz-items-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
}

@media (max-width: 480px) {
  .kz-items-grid {
    grid-template-columns: 1fr;
  }
}

/* Skeleton Loading */
.kz-skeleton-card {
  border: 1px solid var(--kz-color-border-hairline);
  background: var(--kz-color-surface-white);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.kz-skeleton-media {
  width: 100%;
  aspect-ratio: 1 / 1;
  background: #f0ebe7;
  animation: pulse 1.5s infinite ease-in-out;
}

.kz-skeleton-body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.kz-skeleton-line {
  height: 12px;
  background: #f0ebe7;
  animation: pulse 1.5s infinite ease-in-out;
}

.kz-skeleton-line--short {
  width: 40%;
}

.kz-skeleton-line--half {
  width: 60%;
}

@keyframes pulse {
  0% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.6;
  }
}

/* Empty State */
.kz-grid-empty {
  padding: 4rem 2rem;
  text-align: center;
  border: 1px dashed var(--kz-color-border-hairline);
  background: #faf8f5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.kz-empty-symbol {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.kz-empty-title {
  font-family: var(--kz-font-serif);
  font-size: 1.25rem;
  color: var(--kz-color-text-primary);
  margin-bottom: 0.5rem;
}

.kz-empty-text {
  font-size: 0.875rem;
  color: var(--kz-color-text-muted);
  max-width: 400px;
}
</style>
