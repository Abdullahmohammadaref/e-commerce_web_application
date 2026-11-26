<!--
  @component CategoryShelfSection
  @description Stitch Category Showcase Shelf matching b2e2ce56 (sections 4-8).
  Features a clickable wide lifestyle banner with dark gradient scrim, bilingual title,
  and a horizontal smooth-scrolling product carousel with side-peek card glimpse, edge fades, and arrows.
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/localeStore'
import { useHorizontalCarousel } from '@/composables/useHorizontalCarousel'
import ItemCard from '@/components/ItemCard.vue'

const props = defineProps<{
  id: string
  title: { ar: string; en: string }
  subtitle?: { ar: string; en: string }
  categoryLink: string
  bannerImg: string
  bannerAlt?: string
  products: any[]
  alternateBg?: boolean
}>()

const localeStore = useLocaleStore()
const carouselRef = ref<HTMLElement | null>(null)
const isRtl = computed(() => localeStore.isRtl)

const {
  canScrollPrev,
  canScrollNext,
  canFadeLeft,
  canFadeRight,
  updateScrollState,
  scrollCarousel,
} = useHorizontalCarousel(carouselRef, isRtl, () => props.products.length)

const localizedTitle = computed(() => {
  return localeStore.localize(props.title, '')
})
</script>

<template>
  <section :id="id" class="kz-category-shelf" :class="{ 'kz-shelf--alt': alternateBg }">
    <div class="kz-container">
      <!-- Wide Clickable Lifestyle Banner (Zero Hover Animations) -->
      <RouterLink :to="categoryLink" class="kz-shelf-banner">
        <img :src="bannerImg" :alt="bannerAlt || localizedTitle" class="kz-shelf-banner-img" />
        <div class="kz-shelf-banner-scrim" />
        <div class="kz-shelf-banner-content">
          <h3 class="kz-shelf-title">{{ localizedTitle }}</h3>
        </div>
      </RouterLink>

      <!-- Shoppable Product Cards Horizontal Carousel -->
      <div class="kz-shelf-carousel-wrapper">
        <!-- Edge Fades (Physical left/right aligned to overflow availability) -->
        <div
          class="kz-shelf-fade kz-shelf-fade--left"
          :class="{ 'is-visible': canFadeLeft }"
          aria-hidden="true"
        />
        <div
          class="kz-shelf-fade kz-shelf-fade--right"
          :class="{ 'is-visible': canFadeRight }"
          aria-hidden="true"
        />

        <!-- Prev Arrow -->
        <button
          type="button"
          class="kz-shelf-arrow kz-shelf-arrow--prev"
          :class="{ 'is-disabled': !canScrollPrev }"
          :disabled="!canScrollPrev"
          :aria-label="localeStore.currentLocale === 'ar' ? 'السابق' : 'Previous products'"
          @click="scrollCarousel('prev')"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="square"
            aria-hidden="true"
          >
            <polyline v-if="localeStore.isRtl" points="9 6 15 12 9 18" />
            <polyline v-else points="15 6 9 12 15 18" />
          </svg>
        </button>

        <!-- Carousel Track -->
        <div ref="carouselRef" class="kz-shelf-track" @scroll.passive="updateScrollState">
          <div v-for="prod in products" :key="prod._id || prod.slug" class="kz-shelf-item">
            <ItemCard :item="prod" content-type="product" />
          </div>
        </div>

        <!-- Next Arrow -->
        <button
          type="button"
          class="kz-shelf-arrow kz-shelf-arrow--next"
          :class="{ 'is-disabled': !canScrollNext }"
          :disabled="!canScrollNext"
          :aria-label="localeStore.currentLocale === 'ar' ? 'التالي' : 'Next products'"
          @click="scrollCarousel('next')"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="square"
            aria-hidden="true"
          >
            <polyline v-if="localeStore.isRtl" points="15 6 9 12 15 18" />
            <polyline v-else points="9 6 15 12 9 18" />
          </svg>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.kz-category-shelf {
  padding: 3.5rem 0;
  background: var(--kz-surface-white, #ffffff);
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
}

.kz-shelf--alt {
  background: var(--kz-canvas-bg, #fcfbf9);
}

.kz-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

/* Wide Clickable Lifestyle Banner — Strictly Zero Hover Animations */
.kz-shelf-banner {
  display: block;
  position: relative;
  overflow: hidden;
  height: 280px;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
  margin-bottom: 1.5rem;
  text-decoration: none;
  cursor: pointer;
  transition: none !important;
}

@media (min-width: 768px) {
  .kz-shelf-banner {
    height: 320px;
  }
}

.kz-shelf-banner-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 0px !important;
  filter: brightness(0.72);
  transition: none !important;
}

.kz-shelf-banner-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(18, 17, 16, 0.78) 0%,
    rgba(18, 17, 16, 0.35) 50%,
    transparent 100%
  );
  transition: none !important;
}

.kz-shelf-banner-content {
  position: absolute;
  inset: 0;
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 600px;
  color: #ffffff;
  z-index: 10;
}

@media (min-width: 768px) {
  .kz-shelf-banner-content {
    padding: 3rem;
  }
}

.kz-shelf-title {
  font-family: var(--kz-font-body, 'Plus Jakarta Sans', sans-serif);
  font-size: 1.875rem;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

@media (min-width: 768px) {
  .kz-shelf-title {
    font-size: 2.25rem;
  }
}

/* Carousel */
.kz-shelf-carousel-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.kz-shelf-track {
  display: flex;
  gap: 1.25rem;
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding: 0.5rem 0;
  width: 100%;
}

.kz-shelf-track::-webkit-scrollbar {
  display: none;
}

/* 4 full cards + < 1/4 (~16%) peek of 5th card on desktop */
.kz-shelf-item {
  flex: 0 0 calc((100% - 5rem) / 4.16);
  min-width: 0;
}

@media (max-width: 1024px) {
  .kz-shelf-item {
    flex: 0 0 calc((100% - 3.75rem) / 3.16);
  }
}

@media (max-width: 768px) {
  .kz-shelf-track {
    gap: 1rem;
  }
  .kz-shelf-item {
    flex: 0 0 calc((100% - 2rem) / 2.16);
  }
}

@media (max-width: 520px) {
  .kz-shelf-track {
    gap: 0.75rem;
  }
  .kz-shelf-item {
    flex: 0 0 calc((100% - 0.75rem) / 1.16);
  }
}

/* Arrow controls */
.kz-shelf-arrow {
  position: absolute;
  top: 42%;
  transform: translateY(-50%);
  z-index: 20;
  width: 40px;
  height: 40px;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
  color: var(--kz-text-primary, #121110);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    opacity 0.2s ease;
}

.kz-shelf-arrow:hover:not(:disabled) {
  background: var(--kz-obsidian, #121110);
  color: #ffffff;
  border-color: var(--kz-obsidian, #121110);
}

.kz-shelf-arrow.is-disabled,
.kz-shelf-arrow:disabled {
  opacity: 0;
  pointer-events: none;
}

.kz-shelf-arrow--prev {
  inset-inline-start: 0.5rem;
}

.kz-shelf-arrow--next {
  inset-inline-end: 0.5rem;
}

/* Soft Fades over peeking sliver */
.kz-shelf-fade {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 84px;
  pointer-events: none;
  z-index: 10;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.kz-shelf-fade.is-visible {
  opacity: 1;
}

.kz-shelf-fade--left {
  left: 0;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0.96) 0%,
    rgba(255, 255, 255, 0.6) 48%,
    rgba(255, 255, 255, 0) 100%
  );
}

.kz-shelf--alt .kz-shelf-fade--left {
  background: linear-gradient(
    to right,
    rgba(252, 251, 249, 0.96) 0%,
    rgba(252, 251, 249, 0.6) 48%,
    rgba(252, 251, 249, 0) 100%
  );
}

.kz-shelf-fade--right {
  right: 0;
  background: linear-gradient(
    to left,
    rgba(255, 255, 255, 0.96) 0%,
    rgba(255, 255, 255, 0.6) 48%,
    rgba(255, 255, 255, 0) 100%
  );
}

.kz-shelf--alt .kz-shelf-fade--right {
  background: linear-gradient(
    to left,
    rgba(252, 251, 249, 0.96) 0%,
    rgba(252, 251, 249, 0.6) 48%,
    rgba(252, 251, 249, 0) 100%
  );
}
</style>
