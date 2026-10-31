<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import { useAuthenticatedStore } from '@/stores/authenticatedStore'

defineProps({
  isShown: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['closeSidebar'])

const localeStore = useLocaleStore()
const authenticatedStore = useAuthenticatedStore()

const close = () => {
  emit('closeSidebar')
}

const handleLocaleToggle = () => {
  localeStore.toggleLocale()
}

const navItems = computed(() => [
  { name: localeStore.dict.nav.home, route: 'home' },
  { name: localeStore.dict.nav.catalogue, route: 'categories' },
  { name: localeStore.dict.nav.stores, route: 'brands' },
])

const categories = computed(() => [
  { name: localeStore.dict.drawer.indoor, hash: '#indoor' },
  { name: localeStore.dict.drawer.magnetic, hash: '#magnetic' },
  { name: localeStore.dict.drawer.outdoor, hash: '#outdoor' },
  { name: localeStore.dict.drawer.profiles, hash: '#profiles' },
])
</script>

<template>
  <div
    class="drawer-overlay"
    :class="{ 'is-open': isShown }"
    :dir="localeStore.isRtl ? 'rtl' : 'ltr'"
  >
    <!-- Scrim backdrop -->
    <div class="drawer-backdrop" @click="close" aria-hidden="true" />

    <!-- Drawer panel -->
    <aside
      class="drawer-panel"
      role="dialog"
      aria-modal="true"
      :aria-label="localeStore.dict.nav.menu"
    >
      <!-- Header -->
      <div class="drawer-header">
        <div class="brand-block">
          <RouterLink
            :to="{ name: 'home' }"
            class="drawer-logo-link"
            :aria-label="localeStore.dict.nav.home"
            @click="close"
          >
            <img
              src="@/assets/images/karizma_logo.svg"
              alt="Karizma Middle East"
              class="drawer-logo"
              width="2182"
              height="802"
            />
          </RouterLink>
        </div>

        <button
          type="button"
          class="close-button"
          :aria-label="localeStore.dict.nav.closeMenu"
          @click="close"
        >
          <svg
            class="close-svg"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="square"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <!-- Search Field (Placeholder for Phase 03 Typeahead) -->
      <div class="drawer-search-container" role="search">
        <div class="drawer-search-box">
          <input
            type="search"
            class="drawer-search-input"
            :placeholder="localeStore.dict.nav.searchPlaceholder"
            :aria-label="localeStore.dict.nav.searchAria"
            readonly
            @click="close"
          />
          <svg
            class="search-icon-svg"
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
        </div>
      </div>

      <!-- Primary Navigation -->
      <nav class="drawer-nav-section" :aria-label="localeStore.dict.nav.menu">
        <div class="section-label">{{ localeStore.dict.drawer.categoriesTitle }}</div>
        <ul class="drawer-nav-list">
          <li v-for="item in navItems" :key="item.route" class="nav-item">
            <RouterLink :to="{ name: item.route }" class="nav-link" @click="close">
              <span>{{ item.name }}</span>
              <svg
                class="chevron-svg"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <polyline :points="localeStore.isRtl ? '15 18 9 12 15 6' : '9 18 15 12 9 6'" />
              </svg>
            </RouterLink>
          </li>
        </ul>

        <!-- Taxonomy Stubs for Phase 03 -->
        <div class="category-pills">
          <RouterLink
            v-for="cat in categories"
            :key="cat.name"
            :to="{ name: 'categories' }"
            class="category-pill"
            @click="close"
          >
            <span class="pill-dot"></span>
            <span>{{ cat.name }}</span>
          </RouterLink>
        </div>
      </nav>

      <!-- Drawer Footer -->
      <div class="drawer-footer">
        <div class="footer-actions">
          <!-- Auth action -->
          <RouterLink
            v-if="!authenticatedStore.user"
            :to="{ name: 'login' }"
            class="drawer-auth-btn"
            :aria-label="localeStore.dict.nav.signIn"
            @click="close"
          >
            <svg
              class="auth-svg"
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
            <span>{{ localeStore.dict.nav.signIn }}</span>
          </RouterLink>

          <RouterLink
            v-else
            :to="{ name: 'purchases' }"
            class="drawer-auth-btn"
            :aria-label="localeStore.dict.nav.account"
            @click="close"
          >
            <svg
              class="auth-svg"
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
            <span>{{ localeStore.dict.nav.account }}</span>
          </RouterLink>

          <!-- Bilingual / Currency Switcher Pill -->
          <button
            type="button"
            class="drawer-locale-pill"
            :aria-label="
              localeStore.currentLocale === 'ar'
                ? localeStore.dict.nav.switchLanguageEn
                : localeStore.dict.nav.switchLanguageAr
            "
            @click="handleLocaleToggle"
          >
            <span class="pill-lang">{{ localeStore.dict.drawer.languageToggle }}</span>
            <span class="pill-sep">|</span>
            <span class="pill-cur">{{ localeStore.dict.nav.currency }}</span>
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  pointer-events: none;
  visibility: hidden;
  transition: visibility 0.25s ease-in-out;
}

.drawer-overlay.is-open {
  pointer-events: auto;
  visibility: visible;
}

.drawer-backdrop {
  position: absolute;
  inset: 0;
  background-color: rgba(18, 17, 16, 0.6);
  backdrop-filter: blur(2px);
  opacity: 0;
  transition: opacity 0.25s ease-in-out;
}

.drawer-overlay.is-open .drawer-backdrop {
  opacity: 1;
}

.drawer-panel {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 320px;
  max-width: 85vw;
  background-color: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121110);
  box-shadow:
    0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow-y: auto;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  border-radius: 0px !important;
}

/* LTR Slide from left */
[dir='ltr'] .drawer-panel {
  left: 0;
  transform: translateX(-100%);
  border-right: 1px solid var(--kz-border, #e5e0dc);
}

[dir='ltr'] .drawer-overlay.is-open .drawer-panel {
  transform: translateX(0);
}

/* RTL Slide from right */
[dir='rtl'] .drawer-panel {
  right: 0;
  transform: translateX(100%);
  border-left: 1px solid var(--kz-border, #e5e0dc);
}

[dir='rtl'] .drawer-overlay.is-open .drawer-panel {
  transform: translateX(0);
}

/* Header */
.drawer-header {
  padding: 1.25rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
  background-color: var(--kz-surface-white, #ffffff);
}

.drawer-logo {
  height: 2.35rem;
  width: auto;
  aspect-ratio: 2182 / 802;
  object-fit: contain;
  display: block;
}

.close-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  color: var(--kz-text-primary, #121110);
  background-color: var(--kz-surface-stone, #f5f2ed);
  border: 1px solid var(--kz-border, #e5e0dc);
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 0px !important;
}

.close-button:hover {
  background-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
}

.close-svg {
  display: block;
}

/* Search */
.drawer-search-container {
  padding: 0.85rem 1rem;
  background-color: var(--kz-surface-container-low, #f7f5f0);
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
}

.drawer-search-box {
  display: flex;
  align-items: center;
  background-color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e0dc);
  padding: 0.4rem 0.75rem;
  border-radius: 0px !important;
}

.drawer-search-input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 0.8rem;
  color: var(--kz-text-primary, #121110);
  outline: none;
  border-radius: 0px !important;
}

.search-icon-svg {
  color: var(--kz-text-muted, #8c827a);
  flex-shrink: 0;
  display: block;
}

/* Navigation Section */
.drawer-nav-section {
  padding: 1rem;
  flex: 1;
}

.section-label {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--kz-text-muted, #8c827a);
  font-weight: 700;
  margin-bottom: 0.75rem;
}

.drawer-nav-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1.25rem;
}

.nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 0.5rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121110);
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  transition: all 0.2s;
  border-radius: 0px !important;
}

.nav-link:hover {
  color: var(--kz-gold, #c5a880);
  background-color: var(--kz-surface-container-low, #f7f5f0);
}

.chevron-svg {
  color: var(--kz-text-muted, #8c827a);
  flex-shrink: 0;
  display: block;
}

.category-pills {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.category-pill {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.6rem;
  font-size: 0.85rem;
  color: var(--kz-text-secondary, #5c554e);
  background-color: var(--kz-surface-container-low, #f7f5f0);
  border: 1px solid var(--kz-border, #e5e0dc);
  transition: all 0.2s;
  border-radius: 0px !important;
}

.category-pill:hover {
  color: var(--kz-obsidian, #121110);
  border-color: var(--kz-gold, #c5a880);
  background-color: var(--kz-surface-white, #ffffff);
}

.pill-dot {
  width: 6px;
  height: 6px;
  background-color: var(--kz-gold, #c5a880);
  display: inline-block;
  border-radius: 0px !important;
}

/* Footer Actions */
.drawer-footer {
  padding: 1rem;
  border-top: 1px solid var(--kz-border, #e5e0dc);
  background-color: var(--kz-surface-stone, #f5f2ed);
}

.footer-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.drawer-auth-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.65rem 0.75rem;
  background-color: var(--kz-obsidian, #121110);
  color: var(--kz-surface-white, #ffffff);
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1px solid var(--kz-obsidian, #121110);
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 0px !important;
}

.drawer-auth-btn:hover {
  background-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
  border-color: var(--kz-gold, #c5a880);
}

.auth-svg {
  display: block;
}

.drawer-locale-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.65rem 0.85rem;
  background-color: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121110);
  font-size: 0.8rem;
  font-weight: 700;
  border: 1px solid var(--kz-border, #e5e0dc);
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 0px !important;
}

.drawer-locale-pill:hover {
  border-color: var(--kz-gold, #c5a880);
  color: var(--kz-gold, #c5a880);
}

.pill-sep {
  color: var(--kz-text-muted, #8c827a);
  font-size: 0.75rem;
}
</style>
