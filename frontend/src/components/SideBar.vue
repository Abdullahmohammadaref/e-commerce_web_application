<!--
  @component SideBar
  @description Mobile navigation touch drawer with 2-tier dynamic taxonomy accordion,
  search typeahead trigger, bilingual toggle, and staff portal links.
-->

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import { useAuthStore } from '@/stores/authStore'
import { useCatalogStore } from '@/stores/catalogStore'

defineProps({
  isShown: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['closeSidebar'])

const router = useRouter()
const localeStore = useLocaleStore()
const authStore = useAuthStore()
const catalogStore = useCatalogStore()

const expandedDepts = ref<Record<string, boolean>>({})

onMounted(async () => {
  if (catalogStore.categoriesTree.length === 0) {
    await catalogStore.fetchCategoriesTree()
  }
})

const toggleDept = (deptId: string) => {
  expandedDepts.value[deptId] = !expandedDepts.value[deptId]
}

const close = () => {
  emit('closeSidebar')
}

const handleSearchClick = () => {
  close()
  catalogStore.toggleSearchModal(true)
}

const handleLocaleToggle = () => {
  localeStore.toggleLocale()
}

const navItems = computed(() => [{ name: localeStore.dict.nav.home, route: 'home' }])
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

      <!-- Search Field (Activates Live SearchModal) -->
      <div class="drawer-search-container" role="search">
        <div class="drawer-search-box" @click="handleSearchClick">
          <input
            type="search"
            class="drawer-search-input"
            :placeholder="localeStore.dict.nav.searchPlaceholder"
            :aria-label="localeStore.dict.nav.searchAria"
            readonly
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
          <li v-if="authStore.isStaff" class="nav-item">
            <RouterLink
              :to="{ path: '/admin/products' }"
              class="nav-link staff-link"
              @click="close"
            >
              <span>{{
                localeStore.currentLocale === 'ar' ? 'لوحة تحكم الإدارة' : 'Admin Operations'
              }}</span>
              <span class="staff-badge">STAFF</span>
            </RouterLink>
          </li>
        </ul>

        <!-- Dynamic 2-Tier Category Taxonomy Accordion -->
        <div class="sidebar-taxonomy-section">
          <div class="section-label">
            {{ localeStore.currentLocale === 'ar' ? 'خيارات الكتالوج' : 'Catalogue Options' }}
          </div>

          <div class="taxonomy-accordion-list">
            <div
              v-for="dept in catalogStore.categoriesTree"
              :key="dept._id"
              class="dept-accordion-item"
            >
              <button type="button" class="dept-accordion-header" @click="toggleDept(dept._id)">
                <span class="dept-name">{{
                  localeStore.localize(dept?.name, 'Catalogue Option')
                }}</span>
                <span class="accordion-icon">{{ expandedDepts[dept._id] ? '−' : '+' }}</span>
              </button>

              <div v-if="expandedDepts[dept._id]" class="subcat-accordion-content">
                <RouterLink
                  :to="`/categories/${dept.slug}`"
                  class="subcat-link dept-all-link"
                  @click="close"
                >
                  ↳ {{ localeStore.currentLocale === 'ar' ? 'تصفح الكل' : 'Browse All' }}
                </RouterLink>

                <div v-for="cat in dept.children" :key="cat._id" class="cat-accordion-group">
                  <RouterLink
                    :to="`/categories/${dept.slug}/${cat.slug}`"
                    class="subcat-link"
                    @click="close"
                  >
                    <span>{{ localeStore.localize(cat?.name, 'Category') }}</span>
                  </RouterLink>

                  <div v-if="cat.children && cat.children.length > 0" class="sub-subcat-list">
                    <RouterLink
                      v-for="sub in cat.children"
                      :key="sub._id"
                      :to="`/categories/${cat.slug}/${sub.slug}`"
                      class="sub-subcat-link"
                      @click="close"
                    >
                      • {{ localeStore.localize(sub?.name, 'Category') }}
                    </RouterLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <!-- Drawer Footer -->
      <div class="drawer-footer">
        <div class="footer-actions">
          <!-- Auth action -->
          <RouterLink
            v-if="!authStore.user"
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

          <!-- Bilingual Language Toggle -->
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

.sidebar-taxonomy-section {
  margin-top: 1.5rem;
}

.taxonomy-accordion-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.dept-accordion-item {
  border: 1px solid var(--kz-border, #e5e0dc);
  background: var(--kz-surface-white, #ffffff);
}

.dept-accordion-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: transparent;
  border: none;
  font-family: var(--kz-font-sans);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121110);
  cursor: pointer;
  text-align: start;
}

.dept-accordion-header:hover {
  background: #fbf9f6;
  color: var(--kz-gold, #c5a880);
}

.accordion-icon {
  font-family: var(--kz-font-mono);
  font-size: 1rem;
  color: var(--kz-gold, #c5a880);
}

.subcat-accordion-content {
  padding: 0.5rem 1rem 0.75rem;
  background: #faf8f5;
  border-top: 1px solid var(--kz-border, #e5e0dc);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.subcat-link {
  display: block;
  font-size: 0.8125rem;
  color: var(--kz-text-primary, #121110);
  text-decoration: none;
  padding: 0.25rem 0;
  transition: color 0.2s;
}

.subcat-link:hover {
  color: var(--kz-gold, #c5a880);
}

.dept-all-link {
  font-weight: 600;
  color: var(--kz-gold, #c5a880);
  margin-bottom: 0.25rem;
}

.cat-accordion-group {
  margin-top: 0.25rem;
}

.sub-subcat-list {
  margin-inline-start: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-top: 0.2rem;
}

.sub-subcat-link {
  font-size: 0.75rem;
  color: var(--kz-text-muted, #8c827a);
  text-decoration: none;
}

.sub-subcat-link:hover {
  color: var(--kz-gold, #c5a880);
}

.staff-link {
  color: var(--kz-gold, #c5a880) !important;
  font-weight: 700;
}

.staff-badge {
  font-family: var(--kz-font-mono);
  font-size: 0.625rem;
  background: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
  padding: 0.15rem 0.35rem;
}
</style>
