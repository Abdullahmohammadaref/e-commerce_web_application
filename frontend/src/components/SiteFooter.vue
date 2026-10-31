<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'

const localeStore = useLocaleStore()

// Reactive state for mobile accordion sections
const openSections = ref({
  brand: false,
  departments: true,
  customerCare: false,
  compliance: false,
})

const toggleSection = (key) => {
  openSections.value[key] = !openSections.value[key]
}
</script>

<template>
  <footer class="footer-root" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="footer-container">
      <!-- ================= DESKTOP 4-COLUMN GRID (> 768px) ================= -->
      <div class="footer-desktop-grid">
        <!-- Col 1: Brand Narrative, SPL Address & Payment Methods -->
        <div class="footer-col brand-col">
          <RouterLink
            :to="{ name: 'home' }"
            class="footer-brand-link"
            :aria-label="localeStore.dict.nav.home"
          >
            <img
              src="@/assets/images/karizma_logo.svg"
              alt="Karizma Middle East"
              class="footer-logo"
              width="2182"
              height="802"
            />
          </RouterLink>
          <p class="brand-text">
            {{ localeStore.dict.footer.brandTagline }}
          </p>

          <div class="legal-meta">
            <div class="meta-row">
              <svg
                class="meta-svg"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{{ localeStore.dict.footer.splAddress }}</span>
            </div>
            <div class="meta-row">
              <svg
                class="meta-svg"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span>{{ localeStore.dict.footer.vatNumber }}</span>
            </div>
            <div class="meta-row">
              <svg
                class="meta-svg"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <rect x="4" y="2" width="16" height="20" />
                <line x1="9" y1="22" x2="9" y2="22.01" />
                <line x1="8" y1="6" x2="10" y2="6" />
                <line x1="14" y1="6" x2="16" y2="6" />
                <line x1="8" y1="10" x2="10" y2="10" />
                <line x1="14" y1="10" x2="16" y2="10" />
                <line x1="8" y1="14" x2="10" y2="14" />
                <line x1="14" y1="14" x2="16" y2="14" />
              </svg>
              <span>{{ localeStore.dict.footer.crNumber }}</span>
            </div>
          </div>

          <div
            class="payment-methods"
            role="region"
            :aria-label="localeStore.dict.footer.paymentMethodsAria"
          >
            <span class="payment-pill">{{ localeStore.dict.footer.mada }}</span>
            <span class="payment-pill">{{ localeStore.dict.footer.applePay }}</span>
            <span class="payment-pill">{{ localeStore.dict.footer.visa }}</span>
            <span class="payment-pill">{{ localeStore.dict.footer.mastercard }}</span>
          </div>
        </div>

        <!-- Col 2: Lighting Departments -->
        <div class="footer-col">
          <h2 class="col-heading">{{ localeStore.dict.footer.departmentsTitle }}</h2>
          <ul class="footer-links">
            <li>
              <RouterLink :to="{ name: 'categories' }">
                {{ localeStore.dict.footer.deptIndoor }}
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'categories' }">
                {{ localeStore.dict.footer.deptMagnetic }}
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'categories' }">
                {{ localeStore.dict.footer.deptOutdoor }}
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'categories' }">
                {{ localeStore.dict.footer.deptProfiles }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Col 3: Customer Care & Support -->
        <div class="footer-col">
          <h2 class="col-heading">{{ localeStore.dict.footer.customerCareTitle }}</h2>
          <ul class="footer-links">
            <li>
              <RouterLink :to="{ name: 'brands' }">
                {{ localeStore.dict.footer.careStores }}
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'purchases' }">
                {{ localeStore.dict.footer.careOrderTracking }}
              </RouterLink>
            </li>
            <li>
              <a href="#warranty" class="static-link">
                {{ localeStore.dict.footer.careWarranty }}
              </a>
            </li>
            <li>
              <a href="#faq" class="static-link">
                {{ localeStore.dict.footer.careFaq }}
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/966500000000"
                target="_blank"
                rel="noopener noreferrer"
                class="static-link"
              >
                {{ localeStore.dict.footer.careContact }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Col 4: Compliance & Consumer Rights -->
        <div class="footer-col">
          <h2 class="col-heading">{{ localeStore.dict.footer.complianceTitle }}</h2>
          <ul class="footer-links">
            <li class="compliance-item">
              <svg
                class="check-svg"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{{ localeStore.dict.footer.complianceMoc }}</span>
            </li>
            <li class="compliance-item">
              <svg
                class="check-svg"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{{ localeStore.dict.footer.complianceReturns }}</span>
            </li>
            <li class="compliance-item">
              <svg
                class="check-svg"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{{ localeStore.dict.footer.complianceCr }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- ================= MOBILE ACCORDION FOOTER (<= 768px) ================= -->
      <div class="footer-mobile-accordion">
        <!-- 1. Brand Identity Header -->
        <div class="mobile-accordion-section">
          <button
            type="button"
            class="mobile-accordion-trigger"
            :aria-expanded="openSections.brand"
            @click="toggleSection('brand')"
          >
            <span class="accordion-title">{{
              localeStore.currentLocale === 'ar' ? 'عن كاريزما والمقر' : 'About Karizma & Location'
            }}</span>
            <svg
              class="accordion-icon-svg"
              :class="{ 'is-expanded': openSections.brand }"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" class="accordion-v-line" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
          <div v-show="openSections.brand" class="mobile-accordion-body">
            <p class="brand-text">
              {{ localeStore.dict.footer.brandTagline }}
            </p>
            <div class="legal-meta">
              <div class="meta-row">
                <svg
                  class="meta-svg"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="square"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{{ localeStore.dict.footer.splAddress }}</span>
              </div>
              <div class="meta-row">
                <svg
                  class="meta-svg"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="square"
                  aria-hidden="true"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                <span>{{ localeStore.dict.footer.vatNumber }}</span>
              </div>
              <div class="meta-row">
                <svg
                  class="meta-svg"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="square"
                  aria-hidden="true"
                >
                  <rect x="4" y="2" width="16" height="20" />
                  <line x1="9" y1="22" x2="9" y2="22.01" />
                  <line x1="8" y1="6" x2="10" y2="6" />
                  <line x1="14" y1="6" x2="16" y2="6" />
                  <line x1="8" y1="10" x2="10" y2="10" />
                  <line x1="14" y1="10" x2="16" y2="10" />
                  <line x1="8" y1="14" x2="10" y2="14" />
                  <line x1="14" y1="14" x2="16" y2="14" />
                </svg>
                <span>{{ localeStore.dict.footer.crNumber }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. Lighting Departments Accordion -->
        <div class="mobile-accordion-section">
          <button
            type="button"
            class="mobile-accordion-trigger"
            :aria-expanded="openSections.departments"
            @click="toggleSection('departments')"
          >
            <span class="accordion-title">{{ localeStore.dict.footer.departmentsTitle }}</span>
            <svg
              class="accordion-icon-svg"
              :class="{ 'is-expanded': openSections.departments }"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" class="accordion-v-line" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
          <div v-show="openSections.departments" class="mobile-accordion-body">
            <ul class="mobile-links-list">
              <li>
                <RouterLink :to="{ name: 'categories' }">
                  {{ localeStore.dict.footer.deptIndoor }}
                </RouterLink>
              </li>
              <li>
                <RouterLink :to="{ name: 'categories' }">
                  {{ localeStore.dict.footer.deptMagnetic }}
                </RouterLink>
              </li>
              <li>
                <RouterLink :to="{ name: 'categories' }">
                  {{ localeStore.dict.footer.deptOutdoor }}
                </RouterLink>
              </li>
              <li>
                <RouterLink :to="{ name: 'categories' }">
                  {{ localeStore.dict.footer.deptProfiles }}
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>

        <!-- 3. Customer Care & Support Accordion -->
        <div class="mobile-accordion-section">
          <button
            type="button"
            class="mobile-accordion-trigger"
            :aria-expanded="openSections.customerCare"
            @click="toggleSection('customerCare')"
          >
            <span class="accordion-title">{{ localeStore.dict.footer.customerCareTitle }}</span>
            <svg
              class="accordion-icon-svg"
              :class="{ 'is-expanded': openSections.customerCare }"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" class="accordion-v-line" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
          <div v-show="openSections.customerCare" class="mobile-accordion-body">
            <ul class="mobile-links-list">
              <li>
                <RouterLink :to="{ name: 'brands' }">
                  {{ localeStore.dict.footer.careStores }}
                </RouterLink>
              </li>
              <li>
                <RouterLink :to="{ name: 'purchases' }">
                  {{ localeStore.dict.footer.careOrderTracking }}
                </RouterLink>
              </li>
              <li>
                <a href="#warranty" class="static-link">
                  {{ localeStore.dict.footer.careWarranty }}
                </a>
              </li>
              <li>
                <a href="#faq" class="static-link">
                  {{ localeStore.dict.footer.careFaq }}
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/966500000000"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="static-link"
                >
                  {{ localeStore.dict.footer.careContact }}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <!-- 4. Compliance & Consumer Rights Accordion -->
        <div class="mobile-accordion-section">
          <button
            type="button"
            class="mobile-accordion-trigger"
            :aria-expanded="openSections.compliance"
            @click="toggleSection('compliance')"
          >
            <span class="accordion-title">{{ localeStore.dict.footer.complianceTitle }}</span>
            <svg
              class="accordion-icon-svg"
              :class="{ 'is-expanded': openSections.compliance }"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" class="accordion-v-line" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
          <div v-show="openSections.compliance" class="mobile-accordion-body">
            <ul class="mobile-links-list">
              <li class="compliance-item">
                <svg
                  class="check-svg"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="square"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{{ localeStore.dict.footer.complianceMoc }}</span>
              </li>
              <li class="compliance-item">
                <svg
                  class="check-svg"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="square"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{{ localeStore.dict.footer.complianceReturns }}</span>
              </li>
              <li class="compliance-item">
                <svg
                  class="check-svg"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="square"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{{ localeStore.dict.footer.complianceCr }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Mobile Payment Badges -->
        <div
          class="mobile-payment-bar"
          role="region"
          :aria-label="localeStore.dict.footer.paymentMethodsAria"
        >
          <span class="payment-pill">{{ localeStore.dict.footer.mada }}</span>
          <span class="payment-pill">{{ localeStore.dict.footer.applePay }}</span>
          <span class="payment-pill">{{ localeStore.dict.footer.visa }}</span>
          <span class="payment-pill">{{ localeStore.dict.footer.mastercard }}</span>
        </div>
      </div>

      <!-- Bottom Copyright & Compliance Strip -->
      <div class="footer-bottom">
        <p class="copyright-text">
          &copy; {{ new Date().getFullYear() }} {{ localeStore.dict.footer.allRightsReserved }}
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-root {
  width: 100%;
  background-color: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121110);
  border-top: 1px solid var(--kz-border, #e5e0dc);
  margin-top: auto;
}

.footer-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 3rem 1rem 1.5rem;
}

/* ================= DESKTOP GRID ================= */
.footer-desktop-grid {
  display: grid;
  grid-template-columns: 1.8fr 1.2fr 1.2fr 1.5fr;
  gap: 2.5rem;
  margin-bottom: 2.5rem;
}

.footer-col {
  display: flex;
  flex-direction: column;
}

.footer-brand-link {
  display: inline-block;
  margin-bottom: 1rem;
}

.footer-logo {
  height: 2.85rem;
  width: auto;
  aspect-ratio: 2182 / 802;
  object-fit: contain;
  display: block;
}

.brand-text {
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--kz-text-secondary, #5c554e);
  margin-bottom: 1.25rem;
}

.legal-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--kz-text-muted, #8c827a);
  margin-bottom: 1.25rem;
}

.meta-row {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

.meta-svg {
  color: var(--kz-gold, #c5a880);
  flex-shrink: 0;
  margin-top: 0.15rem;
  display: block;
}

.payment-methods {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.payment-pill {
  padding: 0.2rem 0.5rem;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--kz-obsidian, #121110);
  background-color: var(--kz-surface-stone, #f5f2ed);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
}

.col-heading {
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--kz-obsidian, #121110);
  margin-bottom: 1rem;
  position: relative;
  padding-bottom: 0.4rem;
  border-bottom: 2px solid var(--kz-gold, #c5a880);
  display: inline-block;
}

.footer-links {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  font-size: 0.85rem;
}

.footer-links a,
.static-link {
  color: var(--kz-text-secondary, #5c554e);
  text-decoration: none;
  transition: color 0.2s;
}

.footer-links a:hover,
.static-link:hover {
  color: var(--kz-gold, #c5a880);
}

.compliance-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.8rem;
  line-height: 1.4;
  color: var(--kz-text-secondary, #5c554e);
}

.check-svg {
  color: var(--kz-gold, #c5a880);
  flex-shrink: 0;
  margin-top: 0.15rem;
  display: block;
}

/* ================= MOBILE ACCORDIONS ================= */
.footer-mobile-accordion {
  display: none;
  flex-direction: column;
  border-top: 1px solid var(--kz-border, #e5e0dc);
  margin-bottom: 1.5rem;
}

.mobile-accordion-section {
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
}

.mobile-accordion-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 0.5rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--kz-obsidian, #121110);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 0px !important;
}

.mobile-accordion-trigger:hover {
  color: var(--kz-gold, #c5a880);
}

.accordion-title {
  text-align: inherit;
}

.accordion-icon-svg {
  color: var(--kz-gold, #c5a880);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.accordion-icon-svg.is-expanded .accordion-v-line {
  display: none;
}

.mobile-accordion-body {
  padding: 0 0.5rem 1rem;
}

.mobile-links-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  font-size: 0.85rem;
}

.mobile-links-list a {
  color: var(--kz-text-secondary, #5c554e);
  text-decoration: none;
}

.mobile-payment-bar {
  display: flex;
  justify-content: center;
  gap: 0.4rem;
  padding: 1.25rem 0 0.5rem;
}

/* ================= BOTTOM STRIP ================= */
.footer-bottom {
  padding-top: 1.5rem;
  border-top: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  text-align: center;
  font-size: 0.75rem;
  color: var(--kz-text-muted, #8c827a);
}

/* ================= RESPONSIVE TOGGLE ================= */
@media (max-width: 768px) {
  .footer-container {
    padding: 1.5rem 0.75rem 1.25rem;
  }
  .footer-desktop-grid {
    display: none;
  }
  .footer-mobile-accordion {
    display: flex;
  }
}
</style>
