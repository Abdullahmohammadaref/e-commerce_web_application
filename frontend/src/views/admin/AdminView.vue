<!--
  @view AdminView
  @description Master administrative command center overview for Karizma Middle East,
  providing operational telemetry, quick navigation to catalog inventory, and storefront merchandising.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useLocaleStore } from '@/stores/localeStore'
import { useAuthStore } from '@/stores/authStore'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

interface DashboardData {
  range: string
  sales: { grossSales: number; orderCount: number; averageOrderValue: number }
  queues: { ordersToPack: number; needsAttention: number; openClaims: number; newInquiries: number }
  lowStock: Array<{ sku: string; productName: { ar?: string; en?: string }; stock: number }>
}

const localeStore = useLocaleStore()
const authStore = useAuthStore()
const ranges: Array<'today' | '7d' | '30d'> = ['today', '7d', '30d']
const range = ref<'today' | '7d' | '30d'>('7d')
const data = ref<DashboardData | null>(null)
const loading = ref(false)

async function loadDashboard(selectedRange: 'today' | '7d' | '30d' = range.value) {
  range.value = selectedRange
  loading.value = true
  try {
    const res = await fetch(`${API_BASE}/api/admin/dashboard?range=${selectedRange}`, {
      headers: { Authorization: `Bearer ${authStore.token}` },
    })
    if (res.ok) data.value = await res.json()
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboard('7d')
})

useHead({
  title: computed(() =>
    localeStore.currentLocale === 'ar'
      ? 'لوحة الإدارة والتحكم | كاريزما الشرق الأوسط'
      : 'Admin Console Dashboard | Karizma ME',
  ),
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[{ label: localeStore.currentLocale === 'ar' ? 'الرئيسية' : 'Dashboard' }]"
    active-nav="dashboard"
  >
    <div class="dash-overview-page">
      <!-- Title Bar -->
      <div class="dash-title-bar">
        <div class="title-details">
          <h1 class="dash-title">
            {{
              localeStore.currentLocale === 'ar'
                ? 'مرحباً، لوحة القيادة المركزية'
                : 'Welcome to the Command Dashboard'
            }}
          </h1>
        </div>

        <div class="action-buttons">
          <RouterLink to="/admin/products/new" class="btn-primary">
            <svg
              class="icon-sm"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="square"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>
              {{ localeStore.currentLocale === 'ar' ? 'إضافة منتج جديد' : 'Add Product' }}
            </span>
          </RouterLink>
        </div>
      </div>

      <!-- Quick Jump Cards -->
      <section v-if="data" class="kpi-section" style="margin-bottom: 1.5rem">
        <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem">
          <button
            v-for="r in ranges"
            :key="r"
            type="button"
            class="btn-primary"
            :style="range === r ? '' : 'opacity: 0.6'"
            @click="loadDashboard(r)"
          >
            {{ r.toUpperCase() }}
          </button>
        </div>
        <div
          style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
            gap: 0.75rem;
          "
        >
          <div style="border: 1px solid #e2e8f0; padding: 0.9rem; background: #fff">
            <div style="font-size: 0.75rem; color: #64748b">
              {{ localeStore.currentLocale === 'ar' ? 'إجمالي المبيعات' : 'Gross Sales' }}
            </div>
            <div style="font-size: 1.25rem; font-weight: 700">
              {{ data.sales.grossSales.toFixed(2) }} SAR
            </div>
          </div>
          <div style="border: 1px solid #e2e8f0; padding: 0.9rem; background: #fff">
            <div style="font-size: 0.75rem; color: #64748b">
              {{ localeStore.currentLocale === 'ar' ? 'الطلبات' : 'Orders' }}
            </div>
            <div style="font-size: 1.25rem; font-weight: 700">{{ data.sales.orderCount }}</div>
          </div>
          <div style="border: 1px solid #e2e8f0; padding: 0.9rem; background: #fff">
            <div style="font-size: 0.75rem; color: #64748b">
              {{ localeStore.currentLocale === 'ar' ? 'متوسط الطلب' : 'Avg Order' }}
            </div>
            <div style="font-size: 1.25rem; font-weight: 700">
              {{ data.sales.averageOrderValue.toFixed(2) }} SAR
            </div>
          </div>
          <div style="border: 1px solid #e2e8f0; padding: 0.9rem; background: #fff">
            <div style="font-size: 0.75rem; color: #64748b">
              {{ localeStore.currentLocale === 'ar' ? 'للتجهيز' : 'To Pack' }}
            </div>
            <div style="font-size: 1.25rem; font-weight: 700">{{ data.queues.ordersToPack }}</div>
          </div>
          <div style="border: 1px solid #e2e8f0; padding: 0.9rem; background: #fff">
            <div style="font-size: 0.75rem; color: #64748b">
              {{ localeStore.currentLocale === 'ar' ? 'تحتاج مراجعة' : 'Needs Review' }}
            </div>
            <div style="font-size: 1.25rem; font-weight: 700">{{ data.queues.needsAttention }}</div>
          </div>
          <div style="border: 1px solid #e2e8f0; padding: 0.9rem; background: #fff">
            <div style="font-size: 0.75rem; color: #64748b">
              {{ localeStore.currentLocale === 'ar' ? 'طلبات الإرجاع' : 'Open Claims' }}
            </div>
            <div style="font-size: 1.25rem; font-weight: 700">{{ data.queues.openClaims }}</div>
          </div>
          <div style="border: 1px solid #e2e8f0; padding: 0.9rem; background: #fff">
            <div style="font-size: 0.75rem; color: #64748b">
              {{ localeStore.currentLocale === 'ar' ? 'استفسارات جديدة' : 'New Inquiries' }}
            </div>
            <div style="font-size: 1.25rem; font-weight: 700">{{ data.queues.newInquiries }}</div>
          </div>
        </div>
      </section>

      <div class="quick-grid">
        <RouterLink to="/admin/products" class="quick-card">
          <div class="quick-header">
            <!-- Light Icon -->
            <svg
              class="quick-icon"
              viewBox="0 0 24 24"
              width="28"
              height="28"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
            >
              <path d="M9 18h6M10 22h4" />
              <path
                d="M12 2a7 7 0 0 0-4.95 11.95c.7.7 1.25 1.55 1.45 2.55h7a6.2 6.2 0 0 1 1.45-2.55A7 7 0 0 0 12 2z"
              />
            </svg>
            <svg
              class="arrow-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </div>
          <div class="quick-body">
            <h3 class="quick-title">
              {{ localeStore.currentLocale === 'ar' ? 'المنتجات' : 'Products' }}
            </h3>
            <p class="quick-desc">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'إضافة أو تعديل المنتجات، تحديث الأسعار، وإدارة المخزون.'
                  : 'Add or edit products, update prices, and manage inventory.'
              }}
            </p>
          </div>
        </RouterLink>

        <RouterLink to="/admin/categories" class="quick-card">
          <div class="quick-header">
            <!-- Category Icon -->
            <svg
              class="quick-icon"
              viewBox="0 0 24 24"
              width="28"
              height="28"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
            >
              <polygon points="12 2 17 11 7 11" />
              <rect x="3" y="13" width="8" height="8" />
              <circle cx="17.5" cy="17.5" r="4" />
            </svg>
            <svg
              class="arrow-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </div>
          <div class="quick-body">
            <h3 class="quick-title">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'الأقسام والعلامات التجارية'
                  : 'Categories & Brands'
              }}
            </h3>
            <p class="quick-desc">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'ترتيب الأقسام الرئيسية والفرعية، مواصفات المنتجات، والعلامات التجارية.'
                  : 'Organize main categories, subcategories, product specs, and brands.'
              }}
            </p>
          </div>
        </RouterLink>

        <RouterLink to="/admin/settings/storefront" class="quick-card">
          <div class="quick-header">
            <!-- View Quilt Icon -->
            <svg
              class="quick-icon"
              viewBox="0 0 24 24"
              width="28"
              height="28"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
            >
              <rect x="3" y="3" width="18" height="18" />
              <line x1="9" y1="3" x2="9" y2="21" />
              <line x1="9" y1="12" x2="21" y2="12" />
            </svg>
            <svg
              class="arrow-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </div>
          <div class="quick-body">
            <h3 class="quick-title">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'تخصيص الصفحة الرئيسية'
                  : 'Storefront Customizer'
              }}
            </h3>
            <p class="quick-desc">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'تعديل صور الواجهة الرئيسية، أشرطة العروض، وأرفف الأقسام.'
                  : 'Edit homepage banners, offer strips, and category shelves.'
              }}
            </p>
          </div>
        </RouterLink>

        <RouterLink to="/admin/settings/business" class="quick-card">
          <div class="quick-header">
            <svg
              class="quick-icon"
              viewBox="0 0 24 24"
              width="28"
              height="28"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
            >
              <circle cx="12" cy="12" r="3" />
              <path
                d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06-2 2-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21h-2.8v-.09A1.65 1.65 0 0 0 11 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06-2-2 .06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3v-2.8h.09A1.65 1.65 0 0 0 4.6 11a1.65 1.65 0 0 0-.33-1.82l-.06-.06 2-2 .06.06a1.65 1.65 0 0 0 1.82.33H8.2A1.65 1.65 0 0 0 9.6 4.6V3h2.8v.09A1.65 1.65 0 0 0 14 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06 2 2-.06.06a1.65 1.65 0 0 0-.33 1.82v.1A1.65 1.65 0 0 0 20.9 10.6H21v2.8h-.09A1.65 1.65 0 0 0 19.4 15z"
              />
            </svg>
            <svg
              class="arrow-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </div>
          <div class="quick-body">
            <h3 class="quick-title">
              {{ localeStore.currentLocale === 'ar' ? 'الإعدادات' : 'Settings' }}
            </h3>
            <p class="quick-desc">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'إدارة مستودعات المتجر وإعدادات النظام.'
                  : 'Manage store warehouses and system settings.'
              }}
            </p>
          </div>
        </RouterLink>

        <RouterLink to="/admin/orders" class="quick-card">
          <div class="quick-header">
            <svg
              class="quick-icon"
              viewBox="0 0 24 24"
              width="28"
              height="28"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
            >
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" />
              <line x1="9" y1="12" x2="15" y2="12" />
              <line x1="9" y1="16" x2="13" y2="16" />
            </svg>
            <svg
              class="arrow-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </div>
          <div class="quick-body">
            <h3 class="quick-title">
              {{ localeStore.dict.adminOrders.pageTitle }}
            </h3>
            <p class="quick-desc">
              {{ localeStore.dict.adminOrders.pageSubtitle }}
            </p>
          </div>
        </RouterLink>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.dash-overview-page {
  padding: 32px;
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.dash-title-bar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e5e0dc;
}

@media (min-width: 768px) {
  .dash-title-bar {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

.title-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.subtitle-badge {
  display: flex;
  align-items: center;
  gap: 8px;
}

.gold-dot {
  width: 8px;
  height: 8px;
  background-color: var(--color-accent, #c5a880);
}

.subtitle-text {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777777;
}

.dash-title {
  font-size: 26px;
  font-weight: 600;
  color: #111111;
  letter-spacing: -0.5px;
}

.dash-desc {
  font-size: 13px;
  color: #666666;
  max-width: 700px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background-color: var(--color-accent, #c5a880);
  color: #111111;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  text-decoration: none;
  border: none;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background-color: #b59870;
}

/* Quick Grid */
.quick-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

@media (min-width: 768px) {
  .quick-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.quick-card {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  padding: 24px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  border-radius: 0;
  transition: all 0.2s ease;
}

.quick-card:hover {
  border-color: var(--color-accent, #c5a880);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.quick-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.quick-icon {
  font-size: 28px;
  color: var(--color-accent, #c5a880);
}

.arrow-icon {
  font-size: 18px;
  color: #999999;
  transition: transform 0.2s ease;
}

.quick-card:hover .arrow-icon {
  transform: translate(2px, -2px);
  color: #111111;
}

.quick-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-title {
  font-size: 16px;
  font-weight: 600;
  color: #111111;
}

.quick-desc {
  font-size: 12px;
  color: #666666;
  line-height: 1.5;
}

/* Pillars */
.pillars-panel {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 16px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  padding: 20px;
}

@media (min-width: 640px) {
  .pillars-panel {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .pillars-panel {
    grid-template-columns: repeat(4, 1fr);
  }
}

.pillar-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pillar-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777777;
  font-weight: 600;
}

.pillar-val {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #111111;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.status-dot.green {
  background-color: #166534;
}

.icon-sm {
  font-size: 16px;
}
</style>
