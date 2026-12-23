<!--
  @component AdminLayout
  @description Unified administrative master layout shell featuring 90-degree obsidian aesthetics,
  fixed dark sidebar navigation, staff status indicators, and multilingual breadcrumb telemetry.
-->

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/localeStore'

interface BreadcrumbItem {
  label: string
  to?: string
}

const props = defineProps<{
  breadcrumbs?: BreadcrumbItem[]
  activeNav?: string
}>()

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()

const isProfileModalOpen = ref(false)
const profileNameEn = ref('')
const profileNameAr = ref('')
const isSavingProfile = ref(false)
const profileError = ref('')

onMounted(() => {
  if (authStore.token) {
    authStore.fetchCurrentUser()
  }
})

const displayUserName = computed(() => {
  const user = authStore.user
  const role = user?.role
  const roleTag = role === 'admin' ? '(Admin)' : role === 'manager' ? '(Manager)' : '(Employee)'

  const rawEn = (user?.name || '').trim()
  const rawAr = (user?.nameAr || '').trim()

  const cleanedEn = rawEn.replace(/\s*\((Admin|Manager|Employee)\)\s*$/i, '').trim()
  const cleanedAr = rawAr.replace(/\s*\((Admin|Manager|Employee)\)\s*$/i, '').trim()

  let baseName: string
  if (localeStore.currentLocale === 'ar') {
    baseName = cleanedAr || cleanedEn || 'موظف كاريزما'
  } else {
    // Handle legacy seeded Arabic name gracefully if profile has not yet synced
    const isLegacyArabicOnly = cleanedEn === 'مدير النظام' && !cleanedAr
    baseName = isLegacyArabicOnly ? 'System Admin' : cleanedEn || 'Karizma Staff'
  }

  return `${baseName} ${roleTag}`
})

function openProfileModal() {
  const user = authStore.user
  const cleanedEn = (user?.name || '').replace(/\s*\((Admin|Manager|Employee)\)\s*$/i, '').trim()
  const isLegacyArabicOnly = cleanedEn === 'مدير النظام' && !user?.nameAr
  profileNameEn.value = isLegacyArabicOnly ? 'System Admin' : cleanedEn
  profileNameAr.value = user?.nameAr || (isLegacyArabicOnly ? 'مدير النظام' : '')
  profileError.value = ''
  isProfileModalOpen.value = true
}

async function saveProfileName() {
  if (!profileNameEn.value.trim()) {
    profileError.value =
      localeStore.currentLocale === 'ar'
        ? 'الاسم باللغة الإنجليزية مطلوب.'
        : 'English name is required.'
    return
  }
  isSavingProfile.value = true
  profileError.value = ''
  try {
    await authStore.updateProfile({
      name: profileNameEn.value.trim(),
      nameAr: profileNameAr.value.trim(),
    })
    isProfileModalOpen.value = false
  } catch (err) {
    profileError.value = err instanceof Error ? err.message : 'Failed to update profile'
  } finally {
    isSavingProfile.value = false
  }
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/admin/login')
}

const navItems = computed(() => {
  const isAr = localeStore.currentLocale === 'ar'
  return [
    {
      section: isAr ? 'نظرة عامة' : 'Overview',
      items: [
        {
          label: isAr ? 'لوحة التحكم' : 'Dashboard',
          icon: 'grid_view',
          to: '/admin',
          id: 'dashboard',
        },
      ],
    },
    {
      section: isAr ? 'واجهة المتجر' : 'Storefront',
      items: [
        {
          label: isAr ? 'المخصص المرئي' : 'Visual Customizer',
          icon: 'view_quilt',
          to: '/admin/settings/storefront',
          id: 'storefront',
        },
      ],
    },
    {
      section: isAr ? 'الكتالوج والمخزون' : 'Catalog & Inventory',
      items: [
        {
          label: isAr ? 'الطلبات والتوصيل' : 'Orders & Dispatch',
          icon: 'orders',
          to: '/admin/orders',
          id: 'orders',
        },
        {
          label: isAr ? 'المنتجات' : 'Products',
          icon: 'light',
          to: '/admin/products',
          id: 'products',
        },
        {
          label: isAr ? 'الأقسام والعلامات التجارية' : 'Categories & Brands',
          icon: 'category',
          to: '/admin/categories',
          id: 'categories',
        },
      ],
    },
    {
      section: isAr ? 'العمليات' : 'Operations',
      items: [
        {
          label: isAr ? 'المرتجعات والضمان' : 'Returns & Claims',
          icon: 'grid_view',
          to: '/admin/returns',
          id: 'returns',
        },
        {
          label: isAr ? 'العروض والكوبونات' : 'Promotions',
          icon: 'grid_view',
          to: '/admin/promotions',
          id: 'promotions',
        },
        {
          label: isAr ? 'الاستفسارات' : 'Inquiries',
          icon: 'grid_view',
          to: '/admin/inquiries',
          id: 'inquiries',
        },
        {
          label: isAr ? 'العملاء' : 'Customers',
          icon: 'grid_view',
          to: '/admin/users',
          id: 'users',
        },
      ],
    },
    {
      section: isAr ? 'النظام' : 'System',
      items: [
        {
          label: isAr ? 'فريق العمل' : 'Team & Roles',
          icon: 'settings',
          to: '/admin/team',
          id: 'team',
        },
        {
          label: isAr ? 'الإعدادات' : 'Settings',
          icon: 'settings',
          to: '/admin/settings/business',
          id: 'settings',
        },
      ],
    },
  ]
})
</script>

<template>
  <div class="admin-shell" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <!-- Obsidian Dark Fixed Sidebar -->
    <aside class="admin-sidebar">
      <div class="sidebar-top">
        <div class="sidebar-brand">
          <img
            src="@/assets/images/karizma_logo.svg"
            alt="Karizma Middle East"
            class="sidebar-brand-logo"
          />
          <span class="brand-subtitle">{{
            localeStore.currentLocale === 'ar' ? 'لوحة الإدارة' : 'Admin Console'
          }}</span>
        </div>

        <nav class="sidebar-nav">
          <div v-for="sec in navItems" :key="sec.section" class="nav-section">
            <span class="section-title">{{ sec.section }}</span>
            <RouterLink
              v-for="item in sec.items"
              :key="item.to"
              :to="item.to"
              class="nav-link"
              :class="{
                active:
                  props.activeNav === item.id ||
                  (route.path.startsWith(item.to) &&
                    (item.to !== '/admin' || route.path === '/admin')),
              }"
            >
              <span class="nav-icon-wrapper">
                <!-- Grid View (Dashboard) -->
                <svg
                  v-if="item.icon === 'grid_view'"
                  class="nav-svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="square"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                <!-- View Quilt (Storefront CMS) -->
                <svg
                  v-else-if="item.icon === 'view_quilt'"
                  class="nav-svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="square"
                >
                  <rect x="3" y="3" width="18" height="18" />
                  <line x1="9" y1="3" x2="9" y2="21" />
                  <line x1="9" y1="12" x2="21" y2="12" />
                </svg>
                <!-- Orders & Dispatch -->
                <svg
                  v-else-if="item.icon === 'orders'"
                  class="nav-svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="square"
                >
                  <path
                    d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"
                  />
                  <rect x="9" y="3" width="6" height="4" />
                  <line x1="9" y1="12" x2="15" y2="12" />
                  <line x1="9" y1="16" x2="13" y2="16" />
                </svg>
                <!-- Light (Products) -->
                <svg
                  v-else-if="item.icon === 'light'"
                  class="nav-svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="square"
                >
                  <path d="M9 18h6M10 22h4" />
                  <path
                    d="M12 2a7 7 0 0 0-4.95 11.95c.7.7 1.25 1.55 1.45 2.55h7a6.2 6.2 0 0 1 1.45-2.55A7 7 0 0 0 12 2z"
                  />
                </svg>
                <!-- Category (Categories & Brands) -->
                <svg
                  v-else-if="item.icon === 'category'"
                  class="nav-svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="square"
                >
                  <polygon points="12 2 17 11 7 11" />
                  <rect x="3" y="13" width="8" height="8" />
                  <circle cx="17.5" cy="17.5" r="4" />
                </svg>
                <!-- Settings Gear -->
                <svg
                  v-else-if="item.icon === 'settings'"
                  class="nav-svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path
                    d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
                  />
                </svg>
              </span>
              <span>{{ item.label }}</span>
            </RouterLink>
          </div>
        </nav>
      </div>

      <!-- Staff Identity Footer -->
      <div class="sidebar-footer">
        <button
          type="button"
          class="user-block"
          :title="localeStore.currentLocale === 'ar' ? 'تعديل اسم الحساب' : 'Edit Display Name'"
          @click="openProfileModal"
        >
          <div class="user-avatar" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div class="user-info">
            <span class="user-name">{{ displayUserName }}</span>
          </div>
        </button>
        <button
          class="logout-btn"
          :title="localeStore.currentLocale === 'ar' ? 'تسجيل الخروج' : 'Sign Out'"
          @click="handleLogout"
        >
          <svg
            class="logout-svg"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="square"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="admin-main-wrap">
      <!-- Top Fixed Header -->
      <header class="admin-header">
        <div class="header-breadcrumbs">
          <RouterLink to="/admin" class="crumb-link">
            {{ localeStore.currentLocale === 'ar' ? 'لوحة الإدارة' : 'Admin' }}
          </RouterLink>
          <template v-if="props.breadcrumbs && props.breadcrumbs.length > 0">
            <template v-for="(crumb, idx) in props.breadcrumbs" :key="idx">
              <span class="crumb-sep">/</span>
              <RouterLink v-if="crumb.to" :to="crumb.to" class="crumb-link">{{
                crumb.label
              }}</RouterLink>
              <span v-else class="crumb-current">{{ crumb.label }}</span>
            </template>
          </template>
        </div>

        <div class="header-actions">
          <a href="/" target="_blank" class="storefront-link">
            <span>{{ localeStore.currentLocale === 'ar' ? 'عرض المتجر' : 'View Storefront' }}</span>
            <svg
              class="arrow-svg"
              viewBox="0 0 24 24"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="square"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </a>

          <button class="lang-toggle-btn" @click="localeStore.toggleLocale()">
            {{ localeStore.currentLocale === 'ar' ? 'EN' : 'العربية' }}
          </button>
        </div>
      </header>

      <!-- Slot For Page Body -->
      <main class="admin-content-stage">
        <slot />
      </main>
    </div>

    <!-- Staff Profile Display Name Modal -->
    <div
      v-if="isProfileModalOpen"
      class="profile-modal-backdrop"
      @click.self="isProfileModalOpen = false"
    >
      <div class="profile-modal-card">
        <div class="profile-modal-header">
          <h3 class="profile-modal-title">
            {{
              localeStore.currentLocale === 'ar'
                ? 'تعديل اسم المستخدم (EN / AR)'
                : 'Edit User Name (EN / AR)'
            }}
          </h3>
          <button type="button" class="profile-close-btn" @click="isProfileModalOpen = false">
            ✕
          </button>
        </div>

        <form class="profile-modal-body" @submit.prevent="saveProfileName">
          <p v-if="profileError" class="profile-error">{{ profileError }}</p>

          <div class="profile-field">
            <label class="profile-label">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'الاسم بالإنجليزية (إجباري) *'
                  : 'Name in English (Required) *'
              }}
            </label>
            <input
              v-model="profileNameEn"
              type="text"
              class="profile-input"
              placeholder="e.g. Tariq Al-Mansoor"
              required
            />
          </div>

          <div class="profile-field">
            <label class="profile-label">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'الاسم بالعربية (اختياري)'
                  : 'Name in Arabic (Optional)'
              }}
            </label>
            <input
              v-model="profileNameAr"
              type="text"
              dir="rtl"
              class="profile-input text-right"
              placeholder="مثال: طارق المنصور"
            />
          </div>

          <div class="profile-modal-actions">
            <button type="button" class="profile-btn-secondary" @click="isProfileModalOpen = false">
              {{ localeStore.currentLocale === 'ar' ? 'إلغاء' : 'Cancel' }}
            </button>
            <button type="submit" class="profile-btn-primary" :disabled="isSavingProfile">
              {{
                isSavingProfile
                  ? localeStore.currentLocale === 'ar'
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : localeStore.currentLocale === 'ar'
                    ? 'حفظ التعديلات'
                    : 'Save Changes'
              }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-shell {
  display: flex;
  width: 100%;
  min-height: 100vh;
  overflow-x: clip;
  background-color: var(--color-surface, #fcf9f8);
  font-family: var(--font-body, system-ui, sans-serif);
  color: var(--color-text, #111111);
}

/* Sidebar Styles */
.admin-sidebar {
  width: 260px;
  background-color: #111111;
  color: #f3f0ef;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-inline-end: 1px solid #262626;
  position: fixed;
  inset-block-start: 0;
  inset-inline-start: 0;
  inset-block-end: 0;
  z-index: 50;
  border-radius: 0;
}

.sidebar-top {
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.sidebar-brand {
  padding: 16px 22px 14px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 6px;
  border-block-end: 1px solid #262626;
  background-color: #111111;
}

.sidebar-brand-logo {
  height: 54px;
  width: auto;
  max-width: 100%;
  aspect-ratio: 2182 / 802;
  object-fit: contain;
  display: block;
}

.brand-subtitle {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: var(--color-accent, #c5a880);
}

.sidebar-nav {
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.nav-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.section-title {
  padding: 8px 24px 4px;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: #888888;
  font-weight: 600;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 24px;
  font-size: 12px;
  color: #cccccc;
  text-decoration: none;
  border-inline-start: 3px solid transparent;
  transition: all 0.2s ease;
  border-radius: 0;
}

.nav-link:hover {
  color: var(--color-accent, #c5a880);
  background-color: #1a1a1a;
}

.nav-link.active {
  color: var(--color-accent, #c5a880);
  background-color: #1a1a1a;
  border-inline-start-color: var(--color-accent, #c5a880);
  font-weight: 600;
}

.nav-icon {
  font-size: 18px;
}

.sidebar-footer {
  padding: 16px 20px;
  border-block-start: 1px solid #262626;
  background-color: #111111;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.user-block {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
  background: transparent;
  border: none;
  padding: 4px;
  color: inherit;
  text-align: start;
  cursor: pointer;
  border-radius: 0;
  transition: background-color 0.15s ease;
}

.user-block:hover {
  background-color: #1a1a1a;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border: 1px solid var(--color-accent, #c5a880);
  color: var(--color-accent, #c5a880);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.user-name {
  font-size: 12px;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.logout-btn {
  background: transparent;
  border: none;
  color: #888888;
  cursor: pointer;
  padding: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
  border-radius: 0;
}

.logout-btn:hover {
  color: var(--color-accent, #c5a880);
}

/* Main Wrap Styles */
.admin-main-wrap {
  flex: 1;
  margin-inline-start: 260px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.admin-header {
  height: 80px;
  background-color: #ffffff;
  border-block-end: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  position: sticky;
  inset-block-start: 0;
  z-index: 40;
}

.header-breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.crumb-link {
  color: #666666;
  text-decoration: none;
  transition: color 0.2s ease;
}

.crumb-link:hover {
  color: var(--color-accent, #c5a880);
}

.crumb-sep {
  font-size: 14px;
  color: #999999;
}

.crumb-current {
  font-weight: 600;
  color: #111111;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.storefront-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid #111111;
  color: #111111;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  text-decoration: none;
  transition: all 0.2s ease;
  border-radius: 0;
}

.storefront-link:hover {
  background-color: #f6f3f2;
}

.lang-toggle-btn {
  padding: 6px 12px;
  border: 1px solid #e5e0dc;
  background-color: transparent;
  color: #555555;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 0;
}

.lang-toggle-btn:hover {
  border-color: #111111;
  color: #111111;
}

.admin-content-stage {
  flex: 1;
  background-color: #f6f3f2;
  min-height: calc(100vh - 80px);
}

/* Profile Edit Modal */
.profile-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background-color: rgba(18, 17, 16, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.profile-modal-card {
  width: 100%;
  max-width: 440px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0;
}

.profile-modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.profile-modal-title {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
  margin: 0;
}

.profile-close-btn {
  background: transparent;
  border: none;
  font-size: 14px;
  cursor: pointer;
  color: #666666;
}

.profile-modal-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.profile-error {
  margin: 0;
  padding: 8px 12px;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
  font-size: 12px;
}

.profile-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.profile-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: #111111;
}

.profile-input {
  height: 38px;
  padding: 0 12px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  font-size: 12px;
  color: #111111;
  border-radius: 0;
}

.profile-input.text-right {
  text-align: right;
}

.profile-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
}

.profile-btn-secondary {
  padding: 8px 14px;
  background: #ffffff;
  border: 1px solid #e5e0dc;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 0;
}

.profile-btn-primary {
  padding: 8px 16px;
  background-color: var(--color-accent, #c5a880);
  color: #111111;
  border: none;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  border-radius: 0;
}
</style>
