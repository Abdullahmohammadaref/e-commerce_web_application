<!--
  @component NavBar
  @description Sticky application header with desktop 3-column MegaMenu trigger,
  live SearchModal activation, bilingual toggle, cart/wishlist counters, and staff portal link.
-->

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useCatalogStore } from '@/stores/catalogStore'
import MegaMenu from '@/components/nav/MegaMenu.vue'
import SearchModal from '@/components/search/SearchModal.vue'

defineProps({
  isShown: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['toggleSidebar', 'open-wishlist'])

const router = useRouter()
const localeStore = useLocaleStore()
const authStore = useAuthStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const catalogStore = useCatalogStore()

const isScrolled = ref(false)
const searchQuery = ref('')
const isMegaMenuOpen = ref(false)
const hoveredCategoryIndex = ref(0)
let megaMenuTimer: ReturnType<typeof setTimeout> | null = null
let megaMenuOpenIntentTimer: ReturnType<typeof setTimeout> | null = null

const openMegaMenu = (categoryIndex?: number) => {
  if (megaMenuTimer) clearTimeout(megaMenuTimer)
  if (megaMenuOpenIntentTimer) clearTimeout(megaMenuOpenIntentTimer)

  const delay = isMegaMenuOpen.value ? 0 : 280
  if (delay === 0) {
    if (typeof categoryIndex === 'number' && categoryIndex >= 0) {
      hoveredCategoryIndex.value = categoryIndex
    }
    isMegaMenuOpen.value = true
    return
  }

  megaMenuOpenIntentTimer = setTimeout(() => {
    if (typeof categoryIndex === 'number' && categoryIndex >= 0) {
      hoveredCategoryIndex.value = categoryIndex
    }
    isMegaMenuOpen.value = true
    megaMenuOpenIntentTimer = null
  }, delay)
}

const closeMegaMenuWithDelay = () => {
  if (megaMenuOpenIntentTimer) {
    clearTimeout(megaMenuOpenIntentTimer)
    megaMenuOpenIntentTimer = null
  }
  if (megaMenuTimer) clearTimeout(megaMenuTimer)
  megaMenuTimer = setTimeout(() => {
    isMegaMenuOpen.value = false
  }, 200)
}

const cancelMegaMenuClose = () => {
  if (megaMenuTimer) clearTimeout(megaMenuTimer)
}

const handleCategoryClick = () => {
  if (megaMenuOpenIntentTimer) {
    clearTimeout(megaMenuOpenIntentTimer)
    megaMenuOpenIntentTimer = null
  }
  isMegaMenuOpen.value = false
}

const openSearch = () => {
  catalogStore.toggleSearchModal(true)
}

const handleScroll = () => {
  if (typeof window !== 'undefined') {
    isScrolled.value = window.scrollY > 30
  }
}

onMounted(() => {
  if (catalogStore.categoriesTree.length === 0) {
    void catalogStore.fetchCategoriesTree()
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', handleScroll)
  }
  if (megaMenuTimer) clearTimeout(megaMenuTimer)
  if (megaMenuOpenIntentTimer) clearTimeout(megaMenuOpenIntentTimer)
})

const cartCount = computed(() => cartStore.totalItems)

const wishlistCount = computed(() => wishlistStore.totalCount)

const handleToggleSidebar = () => {
  emit('toggleSidebar')
}

const handleWishlistClick = () => {
  wishlistStore.toggleDrawer(true)
  emit('open-wishlist')
}

const handleCartClick = () => {
  cartStore.toggleDrawer(true)
}

const handleLocaleToggle = () => {
  localeStore.toggleLocale()
}

const handleSearchSubmit = () => {
  const query = searchQuery.value.trim()
  if (query) {
    router.push({ path: '/search', query: { q: query } })
  } else {
    catalogStore.toggleSearchModal(true)
  }
}

const quickCategories = computed(() => {
  if (catalogStore.categoriesTree.length > 0) {
    return catalogStore.categoriesTree.slice(0, 5).map((cat) => ({
      name: localeStore.localize(cat.name, ''),
      path: `/categories/${cat.slug}`,
    }))
  }
  return [
    { name: localeStore.dict.drawer.indoor, path: '/categories/indoor-lighting' },
    { name: localeStore.dict.drawer.magnetic, path: '/categories/magnetic-tracks-48v' },
    { name: localeStore.dict.drawer.outdoor, path: '/categories/outdoor-lighting' },
    { name: localeStore.dict.drawer.profiles, path: '/categories/linear-profiles-led' },
  ]
})

const promoConfig = computed(() => catalogStore.storefrontSettings?.promoBar)

const isPromoBarEnabled = computed(() => {
  const bar = promoConfig.value
  if (bar && typeof bar.enabled === 'boolean') {
    return bar.enabled
  }
  return true
})

function resolvePromoField(
  field: { ar?: string; en?: string } | string | undefined,
  fallback: string,
  allowEmptyWhenConfigured = false,
): string {
  const hasServerConfig = Boolean(promoConfig.value)
  if (!field) return hasServerConfig && allowEmptyWhenConfigured ? '' : fallback
  if (typeof field === 'string') {
    const trimmed = field.trim()
    if (trimmed) return trimmed
    return hasServerConfig && allowEmptyWhenConfigured ? '' : fallback
  }
  const loc = localeStore.currentLocale
  const primary = (loc === 'ar' ? field.ar : field.en)?.trim()
  const secondary = (loc === 'ar' ? field.en : field.ar)?.trim()
  if (primary) return primary
  if (secondary) return secondary
  return hasServerConfig && allowEmptyWhenConfigured ? '' : fallback
}

const promoBadge = computed(() =>
  resolvePromoField(promoConfig.value?.badgeLabel, localeStore.dict.nav.flashSaleLabel, true),
)

const promoMessage = computed(() =>
  resolvePromoField(promoConfig.value?.message, localeStore.dict.nav.flashSaleText, false),
)

const promoCtaLabel = computed(() =>
  resolvePromoField(promoConfig.value?.ctaLabel, localeStore.dict.nav.flashSaleLink, true),
)

const promoCtaUrl = computed(() => {
  const url = promoConfig.value?.ctaUrl
  if (promoConfig.value) {
    return url ? url.trim() : ''
  }
  return '/catalogue'
})

const isExternalPromoUrl = computed(() => /^https?:\/\//i.test(promoCtaUrl.value))

const promoLinkTag = computed(() => {
  if (!promoCtaUrl.value) return 'div'
  return isExternalPromoUrl.value ? 'a' : RouterLink
})

const promoLinkAttrs = computed(() => {
  if (!promoCtaUrl.value) return {}
  if (isExternalPromoUrl.value) {
    return {
      href: promoCtaUrl.value,
      target: '_blank',
      rel: 'noopener noreferrer',
    }
  }
  return {
    to: promoCtaUrl.value,
  }
})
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

        <!-- Mobile & Compact Header Search Trigger (Positioned right of logo) -->
        <button
          type="button"
          class="mobile-search-btn"
          :aria-label="localeStore.dict.nav.searchAria"
          :title="localeStore.dict.nav.searchAria"
          @click="openSearch"
        >
          <span class="mobile-search-placeholder">{{
            localeStore.dict.nav.searchPlaceholder
          }}</span>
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
              @focus="openSearch"
              @click="openSearch"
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
          <!-- Staff Portal Link (Desktop) -->
          <nav
            v-if="authStore.isStaff"
            class="nav-links-desktop"
            :aria-label="localeStore.dict.nav.categoriesAria"
          >
            <RouterLink :to="{ path: '/admin/products' }" class="nav-text-link staff-portal-link">
              {{ localeStore.currentLocale === 'ar' ? 'لوحة التحكم' : 'Staff Portal' }}
            </RouterLink>
          </nav>

          <div v-if="authStore.isStaff" class="action-divider" aria-hidden="true"></div>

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
          <button
            type="button"
            class="action-icon-btn"
            :aria-label="localeStore.dict.nav.cart"
            :title="localeStore.dict.nav.cart"
            @click="handleCartClick"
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
          </button>

          <!-- High-Contrast Obsidian Action for Sign In / Account -->
          <RouterLink
            v-if="!authStore.user"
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

    <!-- Line 1: Category Navigation Strip (Hover triggers cascading Mega Menu) -->
    <nav
      class="category-nav-strip"
      :aria-label="localeStore.dict.nav.categoriesAria"
      @mouseleave="closeMegaMenuWithDelay"
    >
      <div class="category-nav-container">
        <ul class="category-nav-list">
          <li
            v-for="(cat, idx) in quickCategories"
            :key="cat.path"
            class="category-nav-item"
            @mouseenter="openMegaMenu(idx)"
          >
            <RouterLink :to="cat.path" class="category-nav-link" @click="handleCategoryClick">
              {{ cat.name }}
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Line 2: Promotional Sub-Bar (Dedicated to marketing and special offers) -->
    <aside
      v-if="isPromoBarEnabled"
      class="promo-sub-strip"
      :aria-label="promoBadge || localeStore.dict.nav.flashSaleLabel"
    >
      <div class="promo-sub-container">
        <component :is="promoLinkTag" v-bind="promoLinkAttrs" class="promo-sub-link">
          <span v-if="promoBadge" class="promo-badge">{{ promoBadge }}</span>
          <span class="promo-message">{{ promoMessage }}</span>
          <span v-if="promoCtaLabel && promoCtaUrl" class="promo-cta">
            {{ promoCtaLabel }}
            <span class="promo-arrow" aria-hidden="true">{{ localeStore.isRtl ? '←' : '→' }}</span>
          </span>
        </component>
      </div>
    </aside>

    <!-- Desktop Cascading Mega Menu -->
    <Transition name="kz-megamenu">
      <MegaMenu
        v-if="isMegaMenuOpen"
        :initial-category-index="hoveredCategoryIndex"
        @close="isMegaMenuOpen = false"
        @mouseenter="cancelMegaMenuClose"
        @mouseleave="closeMegaMenuWithDelay"
      />
    </Transition>

    <!-- Centered Typeahead Search Modal -->
    <SearchModal
      v-if="catalogStore.isSearchModalOpen"
      @close="catalogStore.toggleSearchModal(false)"
    />
  </header>
</template>

<style scoped>
.staff-portal-link {
  color: var(--kz-color-gold, #c5a880) !important;
  font-weight: 600;
}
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
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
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
  justify-self: start;
}

.brand-logo-img {
  height: 3.4rem;
  width: auto;
  aspect-ratio: 2182 / 802;
  object-fit: contain;
  display: block;
}

/* Desktop Search (Centered, balanced width) */
.search-bar-desktop {
  width: clamp(250px, 29vw, 28rem);
  max-width: 28rem;
  margin: 0;
  justify-self: center;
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
  gap: 0.75rem;
  flex-shrink: 0;
  justify-self: end;
}

.nav-links-desktop {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-text-link {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121110);
  text-decoration: none;
  white-space: nowrap;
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
  padding: 0.52rem 0.9rem;
  background-color: var(--kz-obsidian, #121110);
  color: var(--kz-surface-white, #ffffff);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  text-decoration: none;
  white-space: nowrap;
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

/* ================= LINE 1: CATEGORY NAVIGATION STRIP ================= */
.category-nav-strip {
  width: 100%;
  border-top: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  background-color: var(--kz-surface-container-low, #f7f5f0);
  font-size: 0.74rem;
}

.category-nav-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0.5rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.category-nav-list {
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin: 0;
  padding: 0;
}

.category-nav-item {
  display: inline-flex;
}

.category-nav-link {
  font-size: 0.74rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--kz-text-secondary, #5c554e);
  text-decoration: none;
  padding-bottom: 0.2rem;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
}

.category-nav-link:hover,
.category-nav-link.router-link-active {
  color: var(--kz-gold, #c5a880);
  border-bottom-color: var(--kz-gold, #c5a880);
}

/* ================= LINE 2: PROMOTIONAL SUB-BAR ================= */
.promo-sub-strip {
  width: 100%;
  background-color: #f4eee5;
  border-bottom: 1px solid rgba(197, 168, 128, 0.25);
  font-size: 0.775rem;
  line-height: 1.35;
}

.promo-sub-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0.45rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.promo-sub-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  color: var(--kz-text-primary, #121110);
  text-decoration: none;
  transition: opacity 0.2s ease;
}

.promo-sub-link:hover {
  opacity: 0.85;
}

.promo-badge {
  font-weight: 800;
  color: #a17f4a;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.promo-message {
  font-weight: 500;
  color: var(--kz-text-primary, #121110);
}

.promo-cta {
  font-weight: 700;
  color: #a17f4a;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.promo-arrow {
  display: inline-block;
  font-weight: bold;
}

.kz-megamenu-enter-active,
.kz-megamenu-leave-active {
  transition:
    opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.kz-megamenu-enter-from,
.kz-megamenu-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.mobile-search-btn {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  height: 2.35rem;
  padding: 0 0.7rem;
  background-color: rgba(246, 243, 242, 0.65);
  border: 1px solid var(--kz-border, #e5e0dc);
  color: var(--kz-text-muted, #8c827a);
  font-size: 0.8rem;
  cursor: pointer;
  transition:
    border-color 0.2s,
    color 0.2s,
    background-color 0.2s;
  border-radius: 0px !important;
  min-width: 0;
}

.mobile-search-btn:hover {
  border-color: var(--kz-gold, #c5a880);
  background-color: var(--kz-surface-white, #ffffff);
  color: var(--kz-obsidian, #121110);
}

.mobile-search-btn .search-svg {
  color: var(--kz-obsidian, #121110);
  flex-shrink: 0;
}

.mobile-search-placeholder {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: start;
}

/* Responsive Breakpoints */
@media (max-width: 1280px) {
  .header-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }
  .header-actions {
    gap: 0.55rem;
  }
  .search-bar-desktop {
    flex: 1 1 auto;
    width: auto;
    min-width: 180px;
    max-width: 24rem;
    margin: 0 auto;
  }
}

@media (max-width: 992px) {
  .header-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }
  .brand-logo-img {
    height: 2.5rem;
  }
  .header-actions {
    gap: 0.6rem;
  }
  .nav-links-desktop {
    gap: 0.75rem;
  }
  .search-bar-desktop {
    display: none;
  }
  .mobile-search-btn {
    display: inline-flex;
    flex: 1 1 0%;
    min-width: 110px;
  }
  .category-nav-strip {
    display: none;
  }
}

@media (max-width: 768px) {
  .header-container {
    gap: 0.35rem;
    padding: 0 0.65rem;
  }
  .header-actions {
    gap: 0.28rem;
  }
  .hamburger-btn {
    display: inline-flex;
    padding: 0.32rem;
  }
  .nav-links-desktop {
    display: none;
  }
  .action-divider {
    display: none;
  }
  .action-icon-btn {
    width: 2.1rem;
    height: 2.1rem;
  }
  .locale-btn {
    padding: 0.32rem 0.5rem;
  }
  .account-label {
    display: none;
  }
  .account-btn {
    padding: 0.42rem 0.5rem;
  }
  .brand-logo-img {
    height: 2rem;
  }
}

@media (max-width: 520px) {
  .mobile-search-placeholder {
    display: none;
  }
  .mobile-search-btn {
    flex: 0 0 auto;
    min-width: 0;
    width: 2.1rem;
    height: 2.1rem;
    padding: 0;
    justify-content: center;
    margin-inline-end: auto;
  }
}
</style>
