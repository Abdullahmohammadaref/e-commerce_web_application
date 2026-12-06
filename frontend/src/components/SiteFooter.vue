<!--
  @component SiteFooter
  @description Grounded retail storefront footer matching Stitch prototype (cf9ee43d3db5412d918d1f94b7c5d48b).
  Features concise brand bio, location address, SVG social icons (Instagram, WhatsApp, Facebook),
  Contact Us, More About Us, Corporate & Legal policies, and regulatory compliance strip.
-->

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import { useCatalogStore } from '@/stores/catalogStore'

const localeStore = useLocaleStore()
const catalogStore = useCatalogStore()

const supportContact = computed(() => catalogStore.storefrontSettings?.supportContact || {})
const businessInfo = computed(() => catalogStore.storefrontSettings?.businessInfo || {})

const supportPhone = computed(() => supportContact.value.phone?.trim() || '')
const supportEmail = computed(() => supportContact.value.email?.trim() || '')
const supportHours = computed(() => {
  const wh = supportContact.value.workingHours
  return wh ? localeStore.localize(wh).trim() : ''
})

const whatsappHref = computed(() => {
  const raw = supportContact.value.whatsapp?.trim() || ''
  if (!raw) return ''
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  const digits = raw.replace(/\D+/g, '')
  return digits ? `https://wa.me/${digits}` : ''
})

const displayAddress = computed(() => {
  const line = businessInfo.value.addressLine
  return line ? localeStore.localize(line).trim() : ''
})
const displayCr = computed(() => businessInfo.value.crNumber?.trim() || '')
const displayVat = computed(() => businessInfo.value.vatNumber?.trim() || '')

// Reactive state for mobile accordion sections
const openSections = ref({
  contact: true,
  about: false,
  legal: false,
})

const toggleSection = (key: 'contact' | 'about' | 'legal') => {
  openSections.value[key] = !openSections.value[key]
}
</script>

<template>
  <footer class="footer-root" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="footer-container">
      <!-- ================= DESKTOP 4-COLUMN GRID (> 768px) ================= -->
      <div class="footer-desktop-grid">
        <!-- Col 1: Brand Bio & Social Channels -->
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
            />
          </RouterLink>

          <p class="brand-bio-text">
            {{ localeStore.dict.footer.brandBio }}
          </p>

          <div v-if="displayAddress" class="physical-address">
            <svg
              class="address-pin-svg"
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{{ displayAddress }}</span>
          </div>

          <!-- Social Channels -->
          <div class="social-links-row" aria-label="Social Channels">
            <!-- Instagram -->
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              class="social-circle-btn"
              aria-label="Instagram"
            >
              <svg
                class="social-svg"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.75"
                viewBox="0 0 24 24"
                width="16"
                height="16"
              >
                <rect height="20" rx="5" ry="5" width="20" x="2" y="2" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>

            <!-- WhatsApp -->
            <a
              v-if="whatsappHref"
              :href="whatsappHref"
              target="_blank"
              rel="noopener noreferrer"
              class="social-circle-btn"
              aria-label="WhatsApp"
            >
              <svg
                class="social-svg"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.75"
                viewBox="0 0 24 24"
                width="16"
                height="16"
              >
                <path
                  d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                />
              </svg>
            </a>

            <!-- Facebook -->
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              class="social-circle-btn"
              aria-label="Facebook"
            >
              <svg
                class="social-svg"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.75"
                viewBox="0 0 24 24"
                width="16"
                height="16"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
          </div>
        </div>

        <!-- Col 2: Contact Us -->
        <div class="footer-col">
          <h4 class="col-heading">{{ localeStore.dict.footer.contactTitle }}</h4>
          <ul class="footer-links">
            <li v-if="supportPhone">
              <a :href="`tel:${supportPhone}`" class="contact-link">
                <svg
                  class="contact-icon-svg"
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                  />
                </svg>
                <span class="contact-text-ltr">{{ supportPhone }}</span>
              </a>
            </li>
            <li v-if="supportEmail">
              <a :href="`mailto:${supportEmail}`" class="contact-link">
                <svg
                  class="contact-icon-svg"
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="16" x="2" y="4" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span class="contact-text-ltr">{{ supportEmail }}</span>
              </a>
            </li>
            <li v-if="supportHours" class="contact-hours-note">
              <span class="hours-time">{{ supportHours }}</span>
            </li>
            <li>
              <RouterLink to="/orders/track" class="static-link">
                {{ localeStore.dict.footer.careOrderTracking }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Col 3: More About Us -->
        <div class="footer-col">
          <h4 class="col-heading">{{ localeStore.dict.footer.moreAboutTitle }}</h4>
          <ul class="footer-links">
            <li>
              <a href="#about" class="static-link">
                {{ localeStore.dict.footer.aboutKarizma }}
              </a>
            </li>
            <li>
              <a href="#careers" class="static-link">
                {{ localeStore.dict.footer.careers }}
              </a>
            </li>
            <li>
              <a href="#contact" class="static-link">
                {{ localeStore.dict.footer.contactUs }}
              </a>
            </li>
            <li>
              <RouterLink to="/categories" class="static-link">
                {{ localeStore.dict.footer.ourStores }}
              </RouterLink>
            </li>
            <li>
              <a href="#faq" class="static-link">
                {{ localeStore.dict.footer.faq }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Col 4: Corporate & Legal -->
        <div class="footer-col">
          <h4 class="col-heading">{{ localeStore.dict.footer.corporateLegalTitle }}</h4>
          <ul class="footer-links">
            <li>
              <a href="#refund" class="static-link">
                {{ localeStore.dict.footer.refundPolicy }}
              </a>
            </li>
            <li>
              <a href="#privacy" class="static-link">
                {{ localeStore.dict.footer.privacyPolicy }}
              </a>
            </li>
            <li>
              <a href="#terms" class="static-link">
                {{ localeStore.dict.footer.termsOfService }}
              </a>
            </li>
            <li>
              <a href="#shipping" class="static-link">
                {{ localeStore.dict.footer.shippingTerms }}
              </a>
            </li>
            <li>
              <a href="#vat-cert" class="static-link">
                {{ localeStore.dict.footer.vatCertificate }}
              </a>
            </li>
            <li>
              <a href="#cr-cert" class="static-link">
                {{ localeStore.dict.footer.crCertificate }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- ================= MOBILE ACCORDION FOOTER (<= 768px) ================= -->
      <div class="footer-mobile-accordion">
        <!-- Brand Identity Block -->
        <div class="mobile-brand-block">
          <RouterLink :to="{ name: 'home' }">
            <img
              src="@/assets/images/karizma_logo.svg"
              alt="Karizma Middle East"
              class="footer-logo"
            />
          </RouterLink>
          <p class="brand-bio-text">
            {{ localeStore.dict.footer.brandBio }}
          </p>
          <div v-if="displayAddress" class="physical-address">
            <svg
              class="address-pin-svg"
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{{ displayAddress }}</span>
          </div>
          <div class="social-links-row">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              class="social-circle-btn"
              aria-label="Instagram"
            >
              <svg
                class="social-svg"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.75"
                viewBox="0 0 24 24"
                width="16"
                height="16"
              >
                <rect height="20" rx="5" ry="5" width="20" x="2" y="2" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              v-if="whatsappHref"
              :href="whatsappHref"
              target="_blank"
              rel="noopener noreferrer"
              class="social-circle-btn"
              aria-label="WhatsApp"
            >
              <svg
                class="social-svg"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.75"
                viewBox="0 0 24 24"
                width="16"
                height="16"
              >
                <path
                  d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              class="social-circle-btn"
              aria-label="Facebook"
            >
              <svg
                class="social-svg"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.75"
                viewBox="0 0 24 24"
                width="16"
                height="16"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
          </div>
        </div>

        <!-- 1. Contact Us Accordion -->
        <div class="mobile-accordion-section">
          <button
            type="button"
            class="mobile-accordion-trigger"
            :aria-expanded="openSections.contact"
            @click="toggleSection('contact')"
          >
            <span class="accordion-title">{{ localeStore.dict.footer.contactTitle }}</span>
            <svg
              class="accordion-icon-svg"
              :class="{ 'is-expanded': openSections.contact }"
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
          <div v-show="openSections.contact" class="mobile-accordion-body">
            <ul class="mobile-links-list">
              <li v-if="supportPhone">
                <a :href="`tel:${supportPhone}`" class="contact-link">
                  <svg
                    class="contact-icon-svg"
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path
                      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                    />
                  </svg>
                  <span class="contact-text-ltr">{{ supportPhone }}</span>
                </a>
              </li>
              <li v-if="supportEmail">
                <a :href="`mailto:${supportEmail}`" class="contact-link">
                  <svg
                    class="contact-icon-svg"
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="16" x="2" y="4" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span class="contact-text-ltr">{{ supportEmail }}</span>
                </a>
              </li>
              <li v-if="supportHours" class="contact-hours-note">
                <span class="hours-time">{{ supportHours }}</span>
              </li>
              <li>
                <RouterLink to="/orders/track">
                  {{ localeStore.dict.footer.careOrderTracking }}
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>

        <!-- 2. More About Us Accordion -->
        <div class="mobile-accordion-section">
          <button
            type="button"
            class="mobile-accordion-trigger"
            :aria-expanded="openSections.about"
            @click="toggleSection('about')"
          >
            <span class="accordion-title">{{ localeStore.dict.footer.moreAboutTitle }}</span>
            <svg
              class="accordion-icon-svg"
              :class="{ 'is-expanded': openSections.about }"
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
          <div v-show="openSections.about" class="mobile-accordion-body">
            <ul class="mobile-links-list">
              <li>
                <a href="#about">
                  {{ localeStore.dict.footer.aboutKarizma }}
                </a>
              </li>
              <li>
                <a href="#careers">
                  {{ localeStore.dict.footer.careers }}
                </a>
              </li>
              <li>
                <a href="#contact">
                  {{ localeStore.dict.footer.contactUs }}
                </a>
              </li>
              <li>
                <RouterLink to="/categories">
                  {{ localeStore.dict.footer.ourStores }}
                </RouterLink>
              </li>
              <li>
                <a href="#faq">
                  {{ localeStore.dict.footer.faq }}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <!-- 3. Corporate & Legal Accordion -->
        <div class="mobile-accordion-section">
          <button
            type="button"
            class="mobile-accordion-trigger"
            :aria-expanded="openSections.legal"
            @click="toggleSection('legal')"
          >
            <span class="accordion-title">{{ localeStore.dict.footer.corporateLegalTitle }}</span>
            <svg
              class="accordion-icon-svg"
              :class="{ 'is-expanded': openSections.legal }"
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
          <div v-show="openSections.legal" class="mobile-accordion-body">
            <ul class="mobile-links-list">
              <li>
                <a href="#refund">
                  {{ localeStore.dict.footer.refundPolicy }}
                </a>
              </li>
              <li>
                <a href="#privacy">
                  {{ localeStore.dict.footer.privacyPolicy }}
                </a>
              </li>
              <li>
                <a href="#terms">
                  {{ localeStore.dict.footer.termsOfService }}
                </a>
              </li>
              <li>
                <a href="#shipping">
                  {{ localeStore.dict.footer.shippingTerms }}
                </a>
              </li>
              <li>
                <a href="#vat-cert">
                  {{ localeStore.dict.footer.vatCertificate }}
                </a>
              </li>
              <li>
                <a href="#cr-cert">
                  {{ localeStore.dict.footer.crCertificate }}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Payment Gateways Strip -->
      <div class="payment-badges-row" :aria-label="localeStore.dict.footer.paymentMethodsAria">
        <span class="payment-pill mada">مدى mada</span>
        <span class="payment-pill visa">VISA</span>
        <span class="payment-pill mastercard">Mastercard</span>
        <span class="payment-pill applepay">Apple Pay</span>
        <span class="payment-pill stcpay">STC Pay</span>
      </div>

      <!-- Bottom Copyright & Regulatory Strip -->
      <div class="footer-bottom">
        <div class="bottom-inner">
          <span class="copyright-text">
            &copy; {{ new Date().getFullYear() }} {{ localeStore.dict.footer.allRightsReserved }}
          </span>
          <template v-if="displayCr">
            <span class="reg-divider">•</span>
            <span class="reg-meta-item">{{ localeStore.dict.footer.crLabel }} {{ displayCr }}</span>
          </template>
          <template v-if="displayVat">
            <span class="reg-divider">•</span>
            <span class="reg-meta-item"
              >{{ localeStore.dict.footer.vatLabel }} {{ displayVat }}</span
            >
          </template>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
*,
*::before,
*::after {
  border-radius: 0px !important;
  box-sizing: border-box;
}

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
  padding: 3.5rem 1.5rem 2rem 1.5rem;
}

/* Desktop Grid Layout */
.footer-desktop-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 3rem;
  padding-bottom: 2.5rem;
}

.footer-col {
  display: flex;
  flex-direction: column;
}

.brand-col {
  padding-inline-end: 1.5rem;
}

.footer-brand-link {
  display: inline-block;
  margin-bottom: 1rem;
}

.footer-logo {
  height: 50px;
  width: auto;
  max-width: 100%;
  object-fit: contain;
}

.brand-bio-text {
  font-size: 0.8125rem;
  line-height: 1.6;
  color: #5c554e;
  max-width: 360px;
  margin-bottom: 1.25rem;
  font-weight: 400;
}

.physical-address {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.775rem;
  color: #7f766a;
  margin-bottom: 1.5rem;
}

.address-pin-svg {
  flex-shrink: 0;
  color: var(--kz-gold, #c5a880);
}

/* Social Circular Icons */
.social-links-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.social-circle-btn {
  width: 36px;
  height: 36px;
  border: 1px solid #e5e0dc;
  border-radius: 9999px !important;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #121110;
  background-color: #ffffff;
  transition: all 0.2s ease;
  text-decoration: none;
}

.social-circle-btn:hover {
  border-color: #121110;
  color: var(--kz-gold, #c5a880);
  transform: translateY(-1px);
}

.social-svg {
  display: block;
}

/* Column Headings & Links */
.col-heading {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: #121110;
  margin-bottom: 1.25rem;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.footer-links a {
  font-size: 0.8125rem;
  color: #5c554e;
  text-decoration: none;
  transition: color 0.15s ease;
}

.footer-links a:hover {
  color: var(--kz-gold, #c5a880);
}

.contact-link {
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #5c554e;
  text-decoration: none;
  transition: color 0.15s ease;
}

.contact-link:hover {
  color: var(--kz-gold, #c5a880);
}

.contact-icon-svg {
  flex-shrink: 0;
  color: var(--kz-gold, #c5a880);
}

.contact-text-ltr {
  direction: ltr;
  unicode-bidi: isolate;
}

.contact-hours-note {
  font-size: 0.75rem;
  color: #8c827a;
  line-height: 1.5;
  margin-top: 0.35rem;
}

.hours-days {
  display: block;
  color: #5c554e;
  margin-bottom: 0.15rem;
}

.hours-time {
  display: block;
  white-space: nowrap;
}

.static-link {
  cursor: pointer;
}

/* Mobile Accordions */
.footer-mobile-accordion {
  display: none;
}

@media (max-width: 768px) {
  .footer-desktop-grid {
    display: none;
  }

  .footer-mobile-accordion {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding-bottom: 2rem;
  }

  .mobile-brand-block {
    display: flex;
    flex-direction: column;
    padding-bottom: 1rem;
    border-bottom: 1px solid #f0edec;
  }

  .mobile-accordion-section {
    border-bottom: 1px solid #f0edec;
  }

  .mobile-accordion-trigger {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.85rem 0;
    font-size: 0.85rem;
    font-weight: 700;
    color: #121110;
    text-align: inherit;
    cursor: pointer;
  }

  .accordion-icon-svg {
    transition: transform 0.2s ease;
  }

  .accordion-icon-svg.is-expanded .accordion-v-line {
    display: none;
  }

  .mobile-accordion-body {
    padding-bottom: 1rem;
  }

  .mobile-links-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .mobile-links-list a {
    font-size: 0.825rem;
    color: #5c554e;
    text-decoration: none;
  }
}

/* Payment Badges Strip */
.payment-badges-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 1.25rem 0;
  border-top: 1px solid rgba(18, 17, 16, 0.08);
}

@media (max-width: 768px) {
  .payment-badges-row {
    justify-content: center;
  }
}

.payment-pill {
  height: 28px;
  padding: 0 10px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  font-size: 0.6875rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #121110;
  letter-spacing: 0.02em;
  user-select: none;
}

.payment-pill.mada {
  color: #00754a;
}

.payment-pill.visa {
  color: #1a1f71;
  font-family: sans-serif;
  font-weight: 800;
  letter-spacing: 0.1em;
}

.payment-pill.mastercard {
  color: #eb001b;
}

.payment-pill.applepay {
  color: #000000;
}

.payment-pill.stcpay {
  color: #4f008c;
}

/* Bottom Strip */
.footer-bottom {
  padding-top: 1.25rem;
  border-top: 1px solid rgba(18, 17, 16, 0.05);
}

.bottom-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  font-size: 0.75rem;
  color: #7f766a;
  text-align: center;
}

.reg-divider {
  color: #d1c5b8;
}

.reg-meta-item {
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.725rem;
}
</style>
