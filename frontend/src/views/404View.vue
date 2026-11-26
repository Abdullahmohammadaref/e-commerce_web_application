<!--
  @view 404View
  @description 404 Not Found error state matching Stitch prototype (778ea4b6667f47c8bec3c4c79696f27b)
  Clean unboxed layout with Serif 404, micro-tag, search recovery input, and navigation links.
-->

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/localeStore'

const router = useRouter()
const localeStore = useLocaleStore()
const searchQuery = ref('')

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({
      path: '/catalogue',
      query: { search: searchQuery.value.trim() },
    })
  }
}
</script>

<template>
  <div class="unlit-canvas" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="unlit-content">
      <!-- Huge Serif 404 -->
      <div class="unlit-code">404</div>

      <!-- Micro-Tag -->
      <span class="unlit-micro-tag">
        {{ localeStore.isRtl ? 'الصفحة أو المنتج غير موجود' : 'PAGE OR PRODUCT NOT FOUND' }}
      </span>

      <!-- Headline -->
      <h1 class="unlit-heading">
        {{ localeStore.isRtl ? 'هذه المساحة غير مضاءة حالياً.' : 'This Space is Currently Unlit.' }}
      </h1>

      <!-- Description -->
      <p class="unlit-description">
        {{
          localeStore.isRtl
            ? 'قد تكون الصفحة التي تبحث عنها قد تم نقلها أو تحديثها أو أنها غير متوفرة حالياً.'
            : 'The page you are looking for may have been moved, updated, or is temporarily unavailable.'
        }}
      </p>

      <!-- Search Recovery Bar -->
      <form class="unlit-search-form" @submit.prevent="handleSearch">
        <svg
          class="search-icon"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          :placeholder="localeStore.isRtl ? 'ابحث عن المنتجات...' : 'Search products...'"
        />
        <button type="submit" class="search-submit-btn">
          {{ localeStore.isRtl ? 'بحث' : 'Search' }}
        </button>
      </form>

      <!-- Action Buttons -->
      <div class="unlit-actions">
        <RouterLink to="/" class="kz-btn kz-btn-gold">
          {{ localeStore.isRtl ? 'العودة للرئيسية' : 'Return to Home' }}
        </RouterLink>

        <RouterLink to="/catalogue" class="kz-btn kz-btn-outline">
          {{ localeStore.isRtl ? 'تصفح الكتالوج' : 'Browse Catalogue' }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
*,
*::before,
*::after {
  border-radius: 0px !important;
  box-sizing: border-box;
}

.unlit-canvas {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 1.5rem;
  background-color: var(--kz-canvas-bg, #fcfbf9);
  color: var(--kz-text-primary, #121110);
  font-family: var(--kz-font-body, 'Tajawal', sans-serif);
}

.unlit-content {
  max-width: 640px;
  width: 100%;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.unlit-code {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(5.5rem, 14vw, 8.5rem);
  line-height: 1;
  font-weight: 300;
  color: var(--kz-gold, #c5a880);
  letter-spacing: -0.03em;
  margin: 0 0 0.75rem 0;
  user-select: none;
}

.unlit-micro-tag {
  display: block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: #7f766a;
  margin-bottom: 0.85rem;
}

.unlit-heading {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(1.6rem, 4vw, 2.25rem);
  font-weight: 400;
  color: var(--kz-obsidian, #121110);
  margin: 0 0 1rem 0;
}

.unlit-description {
  font-size: 0.95rem;
  line-height: 1.6;
  color: #6b645d;
  max-width: 520px;
  margin: 0 0 2rem 0;
}

/* Recovery Search Form */
.unlit-search-form {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 520px;
  border: 1px solid var(--kz-border, #e5e0dc);
  background-color: #ffffff;
  padding: 4px;
  margin-bottom: 2rem;
  transition: border-color 0.2s ease;
}

.unlit-search-form:focus-within {
  border-color: var(--kz-gold, #c5a880);
}

.search-icon {
  margin: 0 10px;
  color: #7f766a;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  padding: 0.6rem 0.5rem;
  font-size: 0.85rem;
  color: #121110;
  font-family: inherit;
}

.search-submit-btn {
  padding: 0.65rem 1.4rem;
  background-color: var(--kz-gold, #c5a880);
  color: #ffffff;
  border: none;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: background-color 0.2s ease;
  flex-shrink: 0;
}

.search-submit-btn:hover {
  background-color: #b08e61;
}

.unlit-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
}

.kz-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.75rem;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 160px;
}

.kz-btn-gold {
  background-color: var(--kz-gold, #c5a880);
  color: #121110;
  border: 1px solid var(--kz-gold, #c5a880);
}

.kz-btn-gold:hover {
  background-color: #b59870;
  border-color: #b59870;
}

.kz-btn-outline {
  background-color: transparent;
  color: var(--kz-obsidian, #121110);
  border: 1px solid #121110;
}

.kz-btn-outline:hover {
  background-color: #121110;
  color: #ffffff;
}
</style>
