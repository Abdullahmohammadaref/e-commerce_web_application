<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import { useAuthenticatedStore } from '@/stores/authenticatedStore'
import { useCartStore } from '@/stores/cartStore'

defineProps({
  isShown: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['toggleSidebar', 'open-wishlist'])

const router = useRouter()
const localeStore = useLocaleStore()
const authenticatedStore = useAuthenticatedStore()
const cartStore = useCartStore()

const isScrolled = ref(false)
const searchQuery = ref('')

const handleScroll = () => {
  if (typeof window !== 'undefined') {
    isScrolled.value = window.scrollY > 30
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', handleScroll)
  }
})

const cartCount = computed(() => {
  if (!cartStore.products || !Array.isArray(cartStore.products)) return 0
  return cartStore.products.reduce((acc, item) => acc + (item.quantity || 1), 0)
})

// Stored or mock wishlist count for Phase 01 presentation
const wishlistCount = ref(0)

const handleToggleSidebar = () => {
  emit('toggleSidebar')
}

const handleWishlistClick = () => {
  emit('open-wishlist')
}

const handleLocaleToggle = () => {
  localeStore.toggleLocale()
}

const handleSearchSubmit = () => {
  const query = searchQuery.value.trim()
  if (query) {
    router.push({ name: 'categories', query: { q: query } })
  }
}

const quickCategories = computed(() => [
  { name: localeStore.dict.drawer.indoor, route: 'categories' },
  { name: localeStore.dict.drawer.magnetic, route: 'categories' },
  { name: localeStore.dict.drawer.outdoor, route: 'categories' },
  { name: localeStore.dict.drawer.profiles, route: 'categories' },
])
</script>

<template>
  <header
    class="header-root"
    :class="{ 'is-scrolled': isScrolled }"
    :dir="localeStore.isRtl ? 'rtl' : 'ltr'"
  >
    <div class="header-main">
      <div class="header-container">
        <!-- Mobile Hamburger Toggle -->
        <button
          type="button"
          class="hamburger-btn"
          :aria-label="localeStore.dict.nav.menu"
          @click="handleToggleSidebar"
        >
          <svg
            class="hamburger-svg"
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="square"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <!-- Brand Logo -->
        <RouterLink
          :to="{ name: 'home' }"
          class="brand-link"
          :aria-label="localeStore.dict.nav.home"
        >
          <img
            src="@/assets/images/karizma_logo.svg"
            alt="Karizma Middle East"
            class="brand-logo-img"
            width="2182"
            height="802"
          />
        </RouterLink>

        <!-- Wide Retail Search (Stitch / Dayzer / ABYAT pattern) -->
        <div class="search-bar-desktop" role="search">
          <form class="search-box" @submit.prevent="handleSearchSubmit">
            <input
              type="search"
              name="search"
              class="search-input"
              :placeholder="localeStore.dict.nav.searchPlaceholder"
              :aria-label="localeStore.dict.nav.searchAria"
              v-model="searchQuery"
            />
            <button
              type="submit"
              class="search-submit-btn"
              :aria-label="localeStore.dict.nav.searchSubmit"
            >
              <svg
                class="search-svg"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </form>
        </div>

        <!-- Right Utility Actions -->
        <div class="header-actions">
          <!-- Primary Nav Links (Desktop) -->
          <nav class="nav-links-desktop" :aria-label="localeStore.dict.nav.categoriesAria">
            <RouterLink :to="{ name: 'categories' }" class="nav-text-link">
              {{ localeStore.dict.nav.catalogue }}
            </RouterLink>
            <RouterLink :to="{ name: 'brands' }" class="nav-text-link">
              {{ localeStore.dict.nav.stores }}
            </RouterLink>
          </nav>

          <div class="action-divider" aria-hidden="true"></div>

          <!-- Bilingual Toggle Button -->
          <button
            type="button"
            class="locale-btn"
            :aria-label="
              localeStore.currentLocale === 'ar'
                ? localeStore.dict.nav.switchLanguageEn
                : localeStore.dict.nav.switchLanguageAr
            "
            :title="
              localeStore.currentLocale === 'ar'
                ? localeStore.dict.nav.switchLanguageEn
                : localeStore.dict.nav.switchLanguageAr
            "
            @click="handleLocaleToggle"
          >
            <span class="locale-badge">{{
              localeStore.currentLocale === 'ar' ? 'EN' : 'عربي'
            }}</span>
          </button>

          <!-- Wishlist Trigger -->
          <button
            type="button"
            class="action-icon-btn"
            :aria-label="localeStore.dict.nav.wishlist"
            :title="localeStore.dict.nav.wishlist"
            @click="handleWishlistClick"
          >
            <svg
              class="action-svg"
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="square"
              stroke-linejoin="miter"
              aria-hidden="true"
            >
              <path
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              />
            </svg>
            <span v-if="wishlistCount > 0" class="badge-count">{{ wishlistCount }}</span>
          </button>

          <!-- Shopping Cart Trigger -->
          <RouterLink
            :to="{ name: 'cart' }"
            class="action-icon-btn"
            :aria-label="localeStore.dict.nav.cart"
            :title="localeStore.dict.nav.cart"
          >
            <svg
              class="action-svg"
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="square"
              stroke-linejoin="miter"
              aria-hidden="true"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span v-if="cartCount > 0" class="badge-count">{{ cartCount }}</span>
          </RouterLink>

          <!-- High-Contrast Obsidian Action for Sign In / Account -->
          <RouterLink
            v-if="!authenticatedStore.user"
            :to="{ name: 'login' }"
            class="account-btn"
            :aria-label="localeStore.dict.nav.signIn"
          >
            <svg
              class="account-svg"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span class="account-label">{{ localeStore.dict.nav.signIn }}</span>
          </RouterLink>

          <RouterLink
            v-else
            :to="{ name: 'purchases' }"
            class="account-btn"
            :aria-label="localeStore.dict.nav.account"
          >
            <svg
              class="account-svg"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span class="account-label">{{ localeStore.dict.nav.account }}</span>
          </RouterLink>
        </div>
      </div>
    </div>

    <!-- Category Sub-Navigation Strip (Desktop) -->
    <nav class="sub-nav-strip" :aria-label="localeStore.dict.nav.categoriesAria">
      <div class="sub-nav-container">
        <ul class="sub-nav-list">
          <li v-for="cat in quickCategories" :key="cat.name">
            <RouterLink :to="{ name: cat.route }" class="sub-nav-link">
              {{ cat.name }}
            </RouterLink>
          </li>
        </ul>

        <div class="flash-sale-badge">
          <span class="flash-label">{{ localeStore.dict.nav.flashSaleLabel }}</span>
          <span class="flash-text">{{ localeStore.dict.nav.flashSaleText }}</span>
          <span class="flash-arrow" aria-hidden="true">{{ localeStore.isRtl ? '←' : '→' }}</span>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.header-root {
  position: sticky;
  top: 0;
  z-index: 40;
  width: 100%;
  background-color: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
  transition: all 0.25s ease-in-out;
}

.header-root.is-scrolled {
  box-shadow: 0 4px 12px rgba(18, 17, 16, 0.05);
}

.header-main {
  width: 100%;
  padding: 0.85rem 0;
}

.header-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

/* Mobile Hamburger */
.hamburger-btn {
  display: none;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  color: var(--kz-obsidian, #121110);
  background: transparent;
  border: 1px solid transparent;
  transition: all 0.2s;
  border-radius: 0px !important;
  cursor: pointer;
}

.hamburger-btn:hover {
  color: var(--kz-gold, #c5a880);
  background-color: var(--kz-surface-container-low, #f7f5f0);
}

.hamburger-svg {
  display: block;
}

/* Brand Link & Logo */
.brand-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  flex-shrink: 0;
}

.brand-logo-img {
  height: 2.75rem;
  width: auto;
  aspect-ratio: 2182 / 802;
  object-fit: contain;
  display: block;
}

/* Desktop Search (Dayzer / ABYAT Wide Pattern) */
.search-bar-desktop {
  flex: 1;
  max-width: 36rem;
  margin: 0 0.5rem;
}

.search-box {
  display: flex;
  align-items: center;
  background-color: rgba(246, 243, 242, 0.65);
  border: 1px solid var(--kz-border, #e5e0dc);
  padding: 0 0.25rem 0 0.85rem;
  transition: all 0.2s;
  border-radius: 0px !important;
}

[dir='rtl'] .search-box {
  padding: 0 0.85rem 0 0.25rem;
}

.search-box:hover {
  border-color: var(--kz-gold, #c5a880);
}

.search-box:focus-within {
  background-color: var(--kz-surface-white, #ffffff);
  border-color: var(--kz-gold, #c5a880);
  box-shadow: 0 0 0 1px var(--kz-gold, #c5a880);
}

.search-input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 0.875rem;
  line-height: 1.5;
  padding: 0.5rem 0;
  color: var(--kz-text-primary, #121110);
  outline: none;
  border-radius: 0px !important;
}

.search-input::placeholder {
  color: var(--kz-text-muted, #8c827a);
  font-size: 0.825rem;
}

.search-submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0.65rem;
  background: transparent;
  border: none;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  transition: color 0.2s;
  border-radius: 0px !important;
}

.search-submit-btn:hover {
  color: var(--kz-gold, #c5a880);
}

.search-svg {
  display: block;
}

/* Header Actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.nav-links-desktop {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.nav-text-link {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121110);
  text-decoration: none;
  transition: color 0.2s;
  letter-spacing: 0.02em;
}

.nav-text-link:hover {
  color: var(--kz-gold, #c5a880);
}

.action-divider {
  width: 1px;
  height: 1.5rem;
  background-color: var(--kz-border, #e5e0dc);
  margin: 0 0.15rem;
}

/* Locale Switcher Button */
.locale-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.4rem 0.75rem;
  background-color: var(--kz-surface-stone, #f5f2ed);
  border: 1px solid var(--kz-border, #e5e0dc);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--kz-text-primary, #121110);
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 0px !important;
}

.locale-btn:hover {
  background-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
  border-color: var(--kz-gold, #c5a880);
}

.locale-badge {
  letter-spacing: 0.05em;
}

/* Action Icon Buttons */
.action-icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  color: var(--kz-text-primary, #121110);
  background: transparent;
  border: 1px solid transparent;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 0px !important;
}

.action-icon-btn:hover {
  color: var(--kz-gold, #c5a880);
  background-color: var(--kz-surface-container-low, #f7f5f0);
}

.action-svg {
  display: block;
}

.badge-count {
  position: absolute;
  top: 0.15rem;
  right: 0.15rem;
  background-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
  font-size: 0.65rem;
  font-weight: 800;
  min-width: 1rem;
  height: 1rem;
  padding: 0 0.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0px !important;
}

[dir='rtl'] .badge-count {
  right: auto;
  left: 0.15rem;
}

/* High-Contrast Obsidian Account Button */
.account-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 1rem;
  background-color: var(--kz-obsidian, #121110);
  color: var(--kz-surface-white, #ffffff);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid var(--kz-obsidian, #121110);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  border-radius: 0px !important;
}

.account-btn:hover {
  background-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
  border-color: var(--kz-gold, #c5a880);
}

.account-svg {
  display: block;
}

/* Sub-Navigation Strip (Desktop) */
.sub-nav-strip {
  width: 100%;
  border-top: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  background-color: var(--kz-surface-container-low, #f7f5f0);
  font-size: 0.75rem;
}

.sub-nav-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.sub-nav-list {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 1.75rem;
}

.sub-nav-link {
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--kz-text-secondary, #5c554e);
  text-decoration: none;
  padding-bottom: 0.2rem;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.sub-nav-link:hover {
  color: var(--kz-gold, #c5a880);
  border-bottom-color: var(--kz-gold, #c5a880);
}

.flash-sale-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--kz-text-primary, #121110);
  font-size: 0.75rem;
}

.flash-label {
  font-weight: 800;
  color: var(--kz-gold, #c5a880);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.flash-text {
  font-weight: 500;
}

.flash-arrow {
  color: var(--kz-gold, #c5a880);
  font-weight: bold;
}

/* Responsive Breakpoints */
@media (max-width: 992px) {
  .search-bar-desktop {
    display: none;
  }
  .sub-nav-strip {
    display: none;
  }
}

@media (max-width: 768px) {
  .hamburger-btn {
    display: inline-flex;
  }
  .nav-links-desktop {
    display: none;
  }
  .action-divider {
    display: none;
  }
  .account-label {
    display: none;
  }
  .account-btn {
    padding: 0.5rem 0.6rem;
  }
  .brand-logo-img {
    height: 2.25rem;
  }
}
</style>
