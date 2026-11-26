<!--
  @component ThreeCardBentoShowcase (Archived)
  @description Archived 3-card departmental bento layout created for Karizma Middle East homepage.
  Preserved per user request before adopting the 4-category Stitch bento grid.
-->

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/localeStore'

const localeStore = useLocaleStore()
</script>

<template>
  <section class="kz-bento-section">
    <div class="kz-container">
      <div class="kz-section-header">
        <h2 class="kz-section-title">
          {{
            localeStore.currentLocale === 'ar'
              ? 'تصفح حسب قسم الإنارة'
              : 'Explore by Lighting Category'
          }}
        </h2>
        <RouterLink to="/categories" class="kz-section-link">
          {{ localeStore.currentLocale === 'ar' ? 'عرض جميع التصنيفات' : 'View All Categories' }} →
        </RouterLink>
      </div>

      <div class="kz-bento-grid">
        <!-- Category 1: Indoor -->
        <RouterLink to="/categories/indoor-lighting" class="kz-bento-card kz-bento-card--large">
          <img
            src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80"
            alt="Indoor Lighting"
            class="kz-bento-img"
          />
          <div class="kz-bento-scrim" />
          <div class="kz-bento-caption">
            <span class="kz-bento-tag">01</span>
            <h3 class="kz-bento-h3">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'إنارة داخلية وسبوت لايت'
                  : 'Indoor Lighting & Downlights'
              }}
            </h3>
            <p class="kz-bento-p">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'مضاد للتوهج UGR < 10، فتحات Ø75mm'
                  : 'Anti-Glare UGR < 10, Cutout Ø75mm'
              }}
            </p>
          </div>
        </RouterLink>

        <!-- Department 2: Magnetic Tracks -->
        <RouterLink to="/categories/magnetic-tracks-48v" class="kz-bento-card">
          <img
            src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80"
            alt="Magnetic Tracks"
            class="kz-bento-img"
          />
          <div class="kz-bento-scrim" />
          <div class="kz-bento-caption">
            <span class="kz-bento-tag">02</span>
            <h3 class="kz-bento-h3">
              {{
                localeStore.currentLocale === 'ar' ? 'مسارات مغناطيسية 48V' : 'Magnetic Tracks 48V'
              }}
            </h3>
          </div>
        </RouterLink>

        <!-- Department 3: Outdoor -->
        <RouterLink to="/categories/outdoor-lighting" class="kz-bento-card">
          <img
            src="https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=600&q=80"
            alt="Outdoor Lighting"
            class="kz-bento-img"
          />
          <div class="kz-bento-scrim" />
          <div class="kz-bento-caption">
            <span class="kz-bento-tag">03</span>
            <h3 class="kz-bento-h3">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'إنارة خارجية وحدائق'
                  : 'Outdoor & Garden Lighting'
              }}
            </h3>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.kz-bento-section {
  padding: 4rem 0;
  background: var(--kz-canvas-bg, #fcfbf9);
}

.kz-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.kz-section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
}

.kz-section-title {
  font-family: var(--kz-font-editorial, serif);
  font-size: 1.875rem;
  font-weight: 500;
  color: var(--kz-obsidian, #121110);
}

.kz-section-link {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--kz-gold, #c5a880);
  text-decoration: none;
  transition: opacity 0.2s;
}

.kz-section-link:hover {
  opacity: 0.8;
}

.kz-bento-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

@media (max-width: 900px) {
  .kz-bento-grid {
    grid-template-columns: 1fr;
  }
}

.kz-bento-card {
  position: relative;
  min-height: 280px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 2rem;
  text-decoration: none;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
  background: var(--kz-obsidian, #121110);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.kz-bento-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
}

.kz-bento-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.kz-bento-card:hover .kz-bento-img {
  transform: scale(1.04);
}

.kz-bento-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(18, 17, 16, 0.85) 0%,
    rgba(18, 17, 16, 0.2) 60%,
    transparent 100%
  );
  pointer-events: none;
}

.kz-bento-caption {
  position: relative;
  z-index: 2;
  color: #ffffff;
}

.kz-bento-tag {
  display: inline-block;
  font-family: monospace;
  font-size: 0.75rem;
  color: var(--kz-gold, #c5a880);
  margin-bottom: 0.5rem;
}

.kz-bento-h3 {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 1.25rem;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 0.25rem;
}

.kz-bento-p {
  font-size: 0.8125rem;
  color: rgba(255, 255, 255, 0.75);
}
</style>
