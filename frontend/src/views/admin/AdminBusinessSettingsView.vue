<!--
  @view AdminBusinessSettingsView
  @description Admin management screen for Business Settings and store warehouses.
  Supports creating, editing, activating/deactivating, and deleting stock warehouses with cold-start empty handling.
-->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useHead } from '@unhead/vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/localeStore'
import type { Warehouse } from '@/types/catalog'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const authStore = useAuthStore()
const localeStore = useLocaleStore()

useHead({
  title: computed(() =>
    localeStore.currentLocale === 'ar'
      ? 'الإعدادات | لوحة إدارة كاريزما'
      : 'Settings | Karizma ME Admin',
  ),
})

const warehouses = ref<Warehouse[]>([])
const loading = ref(true)
const saving = ref(false)
const deleting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Store, Tax & Shipping Operational Settings State
const storeSettingsLoading = ref(true)
const storeSettingsSaving = ref(false)
const storeSettingsError = ref('')
const storeSettingsSuccess = ref('')
const storeSettings = ref({
  showMultiWarehouseStock: false,
  freeShippingEnabled: true,
  freeShippingThreshold: 500,
  flatShippingFee: 25,
  taxRatePercent: 15,
  onlinePaymentProvider: 'moyasar' as 'moyasar' | 'mock',
  methodCard: true,
  methodApplePay: true,
  methodStcPay: true,
  methodPayAtStore: true,
  returnWindowDays: 14,
  maintenanceEnabled: false,
  maintenanceMessageAr: '',
  maintenanceMessageEn: '',
  legalNameAr: '',
  legalNameEn: '',
  vatNumber: '',
  crNumber: '',
  businessShortCode: '',
  addressLineAr: '',
  addressLineEn: '',
  supportPhone: '',
  supportWhatsapp: '',
  supportEmail: '',
  supportHoursAr: '',
  supportHoursEn: '',
  staffAlertEmail: '',
})

// Create / Edit Modal State
const isModalOpen = ref(false)
const editingWarehouseId = ref<string | null>(null)
const modalError = ref('')
const branchSplLoading = ref(false)
const form = ref({
  nameEn: '',
  nameAr: '',
  cityEn: '',
  cityAr: '',
  shortCode: '',
  district: '',
  street: '',
  buildingNumber: '',
  postCode: '',
  additionalNumber: '',
  workingNotesAr: '',
  workingNotesEn: '',
  otoPickupLocationCode: '',
  location: null as { lat: number; lng: number } | null,
  isActive: true,
  sortOrder: 0,
})

// Delete Confirmation Modal State
const deleteTarget = ref<Warehouse | null>(null)
const deleteError = ref('')

async function loadWarehouses() {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await fetch(`${API_BASE}/api/settings/warehouses`, {
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })
    if (!res.ok) {
      throw new Error('Failed to load warehouses')
    }
    const data = await res.json()
    warehouses.value = Array.isArray(data) ? data : []
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load warehouses'
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  editingWarehouseId.value = null
  modalError.value = ''
  form.value = {
    nameEn: '',
    nameAr: '',
    cityEn: '',
    cityAr: '',
    shortCode: '',
    district: '',
    street: '',
    buildingNumber: '',
    postCode: '',
    additionalNumber: '',
    workingNotesAr: '',
    workingNotesEn: '',
    otoPickupLocationCode: '',
    location: null,
    isActive: true,
    sortOrder: warehouses.value.length,
  }
  isModalOpen.value = true
}

function openEditModal(wh: Warehouse) {
  editingWarehouseId.value = wh._id
  modalError.value = ''
  form.value = {
    nameEn: wh.name?.en || '',
    nameAr: wh.name?.ar || '',
    cityEn: wh.city?.en || '',
    cityAr: wh.city?.ar || '',
    shortCode: wh.shortCode || '',
    district: wh.district || '',
    street: wh.street || '',
    buildingNumber: wh.buildingNumber || '',
    postCode: wh.postCode || '',
    additionalNumber: wh.additionalNumber || '',
    workingNotesAr: wh.workingNotes?.ar || '',
    workingNotesEn: wh.workingNotes?.en || '',
    otoPickupLocationCode: wh.otoPickupLocationCode || '',
    location: wh.location || null,
    isActive: wh.isActive !== false,
    sortOrder: typeof wh.sortOrder === 'number' ? wh.sortOrder : 0,
  }
  isModalOpen.value = true
}

async function fillBranchFromSpl() {
  const code = form.value.shortCode.replace(/\s+/g, '').toUpperCase()
  form.value.shortCode = code
  if (!/^[A-Z]{4}\d{4}$/.test(code)) {
    modalError.value = localeStore.dict.checkout.shortCodeFormatError
    return
  }
  modalError.value = ''
  branchSplLoading.value = true
  try {
    const res = await fetch(`${API_BASE}/api/address/lookup?code=${encodeURIComponent(code)}`)
    const data = await res.json()
    if (data.status === 'ok' && data.address) {
      form.value.cityEn = data.address.city?.en || form.value.cityEn
      form.value.cityAr = data.address.city?.ar || form.value.cityAr
      form.value.district =
        data.address.district?.en || data.address.district?.ar || form.value.district
      form.value.street = data.address.street?.en || data.address.street?.ar || form.value.street
      form.value.buildingNumber = data.address.buildingNumber || form.value.buildingNumber
      form.value.postCode = data.address.postCode || form.value.postCode
      form.value.additionalNumber = data.address.additionalNumber || form.value.additionalNumber
      if (typeof data.address.lat === 'number' && typeof data.address.lng === 'number') {
        form.value.location = { lat: data.address.lat, lng: data.address.lng }
      }
    } else {
      modalError.value = data.message || localeStore.dict.checkout.shortCodeNotFound
    }
  } catch (err) {
    modalError.value = err instanceof Error ? err.message : 'SPL lookup failed'
  } finally {
    branchSplLoading.value = false
  }
}

function closeModal() {
  isModalOpen.value = false
  editingWarehouseId.value = null
  modalError.value = ''
}

async function saveWarehouse() {
  modalError.value = ''
  const isAr = localeStore.currentLocale === 'ar'
  const en = form.value.nameEn.trim()
  const ar = form.value.nameAr.trim()
  if (!en || !ar) {
    modalError.value = isAr
      ? 'اسم المستودع مطلوب باللغتين الإنجليزية والعربية.'
      : 'Warehouse name in both English and Arabic is required.'
    return
  }

  saving.value = true
  try {
    const payload = {
      name: { en, ar },
      city: {
        en: form.value.cityEn.trim(),
        ar: form.value.cityAr.trim(),
      },
      shortCode: form.value.shortCode.replace(/\s+/g, '').toUpperCase(),
      district: form.value.district.trim(),
      street: form.value.street.trim(),
      buildingNumber: form.value.buildingNumber.trim(),
      postCode: form.value.postCode.trim(),
      additionalNumber: form.value.additionalNumber.trim(),
      workingNotes: {
        ar: form.value.workingNotesAr.trim(),
        en: form.value.workingNotesEn.trim(),
      },
      otoPickupLocationCode: form.value.otoPickupLocationCode.trim(),
      location: form.value.location,
      isActive: form.value.isActive,
      sortOrder: Number(form.value.sortOrder) || 0,
    }
    const isEdit = Boolean(editingWarehouseId.value)
    const url = isEdit
      ? `${API_BASE}/api/settings/warehouses/${editingWarehouseId.value}`
      : `${API_BASE}/api/settings/warehouses`

    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify(payload),
    })

    const body = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(body.message || 'Failed to save warehouse')
    }

    successMessage.value = isAr
      ? isEdit
        ? 'تم تحديث بيانات المستودع.'
        : 'تمت إضافة المستودع بنجاح.'
      : isEdit
        ? 'Warehouse updated.'
        : 'Warehouse added.'
    closeModal()
    await loadWarehouses()
  } catch (err) {
    modalError.value = err instanceof Error ? err.message : 'Unable to save warehouse'
  } finally {
    saving.value = false
  }
}

function onWarehouseRowClick(wh: Warehouse, event: MouseEvent) {
  if (!authStore.isManager) return
  const target = event.target as HTMLElement | null
  if (target?.closest('button, a, input, select, textarea, label')) return
  openEditModal(wh)
}

function promptDelete(wh: Warehouse) {
  deleteError.value = ''
  deleteTarget.value = wh
}

function cancelDelete() {
  deleteTarget.value = null
  deleteError.value = ''
}

async function confirmDeleteWarehouse() {
  if (!deleteTarget.value) return
  deleting.value = true
  deleteError.value = ''
  const isAr = localeStore.currentLocale === 'ar'
  try {
    const res = await fetch(`${API_BASE}/api/settings/warehouses/${deleteTarget.value._id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(body.message || 'Failed to delete warehouse')
    }
    deleteTarget.value = null
    successMessage.value = isAr
      ? 'تم حذف المستودع وتحديث مخزون المنتجات تلقائياً.'
      : 'Warehouse deleted and product stock totals recalculated.'
    await loadWarehouses()
  } catch (err) {
    deleteError.value = err instanceof Error ? err.message : 'Unable to delete warehouse'
  } finally {
    deleting.value = false
  }
}

async function loadStoreSettings() {
  storeSettingsLoading.value = true
  storeSettingsError.value = ''
  try {
    const res = await fetch(`${API_BASE}/api/settings/storefront`, {
      headers: authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {},
    })
    if (!res.ok) {
      throw new Error('Failed to load store settings')
    }
    const data = await res.json()
    storeSettings.value = {
      showMultiWarehouseStock: Boolean(data.showMultiWarehouseStock),
      freeShippingEnabled:
        data.shippingSettings?.freeShippingEnabled !== undefined
          ? Boolean(data.shippingSettings.freeShippingEnabled)
          : true,
      freeShippingThreshold: Number(data.shippingSettings?.freeShippingThreshold ?? 500),
      flatShippingFee: Number(data.shippingSettings?.flatShippingFee ?? 25),
      taxRatePercent: Number(data.taxSettings?.taxRatePercent ?? 15),
      onlinePaymentProvider:
        data.paymentSettings?.onlinePaymentProvider === 'mock' ? 'mock' : 'moyasar',
      methodCard: data.paymentSettings?.methods?.card !== false,
      methodApplePay: data.paymentSettings?.methods?.applepay !== false,
      methodStcPay: data.paymentSettings?.methods?.stcpay !== false,
      methodPayAtStore: data.paymentSettings?.methods?.pay_at_store !== false,
      returnWindowDays: Number(data.paymentSettings?.returnWindowDays ?? 14),
      maintenanceEnabled: Boolean(data.paymentSettings?.maintenanceMode?.enabled),
      maintenanceMessageAr: data.paymentSettings?.maintenanceMode?.message?.ar || '',
      maintenanceMessageEn: data.paymentSettings?.maintenanceMode?.message?.en || '',
      legalNameAr: data.businessInfo?.legalName?.ar || '',
      legalNameEn: data.businessInfo?.legalName?.en || '',
      vatNumber: data.businessInfo?.vatNumber || '',
      crNumber: data.businessInfo?.crNumber || '',
      businessShortCode: data.businessInfo?.nationalAddressShortCode || '',
      addressLineAr: data.businessInfo?.addressLine?.ar || '',
      addressLineEn: data.businessInfo?.addressLine?.en || '',
      supportPhone: data.supportContact?.phone || '',
      supportWhatsapp: data.supportContact?.whatsapp || '',
      supportEmail: data.supportContact?.email || '',
      supportHoursAr: data.supportContact?.workingHours?.ar || '',
      supportHoursEn: data.supportContact?.workingHours?.en || '',
      staffAlertEmail: data.staffAlertEmail || '',
    }
  } catch (err) {
    storeSettingsError.value = err instanceof Error ? err.message : 'Unable to load store settings'
  } finally {
    storeSettingsLoading.value = false
  }
}

async function saveStoreSettings() {
  storeSettingsError.value = ''
  storeSettingsSuccess.value = ''
  const isAr = localeStore.currentLocale === 'ar'
  const threshold = Number(storeSettings.value.freeShippingThreshold)
  const flatFee = Number(storeSettings.value.flatShippingFee)
  const taxRate = Number(storeSettings.value.taxRatePercent)

  if (!Number.isFinite(threshold) || threshold < 0 || !Number.isFinite(flatFee) || flatFee < 0) {
    storeSettingsError.value = isAr
      ? 'يرجى إدخال قيم صالحة وغير سالبة لرسوم الشحن والحد الأدنى.'
      : 'Please enter valid non-negative numbers for shipping thresholds and fees.'
    return
  }

  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) {
    storeSettingsError.value = isAr
      ? 'يجب أن تكون نسبة ضريبة القيمة المضافة بين 0% و 100%.'
      : 'VAT rate must be between 0% و 100%.'
    return
  }

  storeSettingsSaving.value = true
  try {
    const res = await fetch(`${API_BASE}/api/settings/storefront/operations`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify({
        showMultiWarehouseStock: storeSettings.value.showMultiWarehouseStock,
        shippingSettings: {
          freeShippingEnabled: storeSettings.value.freeShippingEnabled,
          freeShippingThreshold: threshold,
          flatShippingFee: flatFee,
        },
        taxSettings: {
          taxRatePercent: taxRate,
          priceIncludesVat: true,
        },
        paymentSettings: {
          onlinePaymentProvider: storeSettings.value.onlinePaymentProvider,
          methods: {
            card: storeSettings.value.methodCard,
            applepay: storeSettings.value.methodApplePay,
            stcpay: storeSettings.value.methodStcPay,
            pay_at_store: storeSettings.value.methodPayAtStore,
          },
          returnWindowDays: Math.max(1, Number(storeSettings.value.returnWindowDays) || 14),
          maintenanceMode: {
            enabled: storeSettings.value.maintenanceEnabled,
            message: {
              ar: storeSettings.value.maintenanceMessageAr.trim(),
              en: storeSettings.value.maintenanceMessageEn.trim(),
            },
          },
        },
        businessInfo: {
          legalName: {
            ar: storeSettings.value.legalNameAr.trim(),
            en: storeSettings.value.legalNameEn.trim(),
          },
          vatNumber: storeSettings.value.vatNumber.trim(),
          crNumber: storeSettings.value.crNumber.trim(),
          nationalAddressShortCode: storeSettings.value.businessShortCode.trim().toUpperCase(),
          addressLine: {
            ar: storeSettings.value.addressLineAr.trim(),
            en: storeSettings.value.addressLineEn.trim(),
          },
        },
        supportContact: {
          phone: storeSettings.value.supportPhone.trim(),
          whatsapp: storeSettings.value.supportWhatsapp.trim(),
          email: storeSettings.value.supportEmail.trim(),
          workingHours: {
            ar: storeSettings.value.supportHoursAr.trim(),
            en: storeSettings.value.supportHoursEn.trim(),
          },
        },
        staffAlertEmail: storeSettings.value.staffAlertEmail.trim(),
      }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(body.message || 'Failed to save store settings')
    }
    storeSettingsSuccess.value = isAr ? 'تم حفظ إعدادات المتجر بنجاح.' : 'Store settings saved.'
  } catch (err) {
    storeSettingsError.value = err instanceof Error ? err.message : 'Unable to save store settings'
  } finally {
    storeSettingsSaving.value = false
  }
}

onMounted(() => {
  void Promise.all([loadWarehouses(), loadStoreSettings()])
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[{ label: localeStore.currentLocale === 'ar' ? 'الإعدادات' : 'Settings' }]"
    active-nav="settings"
  >
    <div class="business-settings-page">
      <!-- Page Header -->
      <div class="page-head">
        <div>
          <h1 class="page-title">
            {{ localeStore.currentLocale === 'ar' ? 'الإعدادات' : 'Settings' }}
          </h1>
        </div>
        <button
          v-if="authStore.isManager"
          type="button"
          class="btn-primary"
          data-testid="add-warehouse-btn"
          @click="openCreateModal"
        >
          {{ localeStore.currentLocale === 'ar' ? '+ إضافة مستودع' : '+ Add Warehouse' }}
        </button>
      </div>

      <!-- Store Display, Tax & Shipping Settings Form -->
      <section class="settings-section-card" data-testid="store-operations-settings">
        <div class="settings-section-head">
          <h2 class="section-heading">
            {{
              localeStore.currentLocale === 'ar'
                ? 'إعدادات المتجر والضريبة والشحن'
                : 'Store, Tax & Shipping Settings'
            }}
          </h2>
        </div>

        <div v-if="storeSettingsError" class="alert-banner alert-error">
          {{ storeSettingsError }}
        </div>
        <div v-if="storeSettingsSuccess" class="alert-banner alert-success">
          {{ storeSettingsSuccess }}
        </div>

        <div v-if="storeSettingsLoading" class="settings-loading">
          {{
            localeStore.currentLocale === 'ar' ? 'جاري تحميل الإعدادات...' : 'Loading settings...'
          }}
        </div>

        <form v-else class="settings-form" @submit.prevent="saveStoreSettings">
          <div class="settings-checkbox-list">
            <label class="checkbox-label">
              <input
                v-model="storeSettings.showMultiWarehouseStock"
                type="checkbox"
                class="field-checkbox"
                :disabled="!authStore.isManager"
                data-testid="toggle-multi-warehouse-stock"
              />
              <span>
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'عرض تفاصيل المخزون حسب كل مستودع للعملاء في صفحة المنتج'
                    : 'Show per-warehouse stock breakdown to customers on product pages'
                }}
              </span>
            </label>

            <label class="checkbox-label">
              <input
                v-model="storeSettings.freeShippingEnabled"
                type="checkbox"
                class="field-checkbox"
                :disabled="!authStore.isManager"
                data-testid="toggle-free-shipping"
              />
              <span>
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'تفعيل الشحن المجاني عند تجاوز الحد الأدنى للطلب'
                    : 'Enable Free Express Shipping above minimum order amount'
                }}
              </span>
            </label>
          </div>

          <div class="field-grid settings-inputs-grid">
            <div v-if="storeSettings.freeShippingEnabled" class="field-group">
              <label class="field-label">
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'الحد الأدنى للشحن المجاني (ر.س)'
                    : 'Free Shipping Threshold (SAR)'
                }}
              </label>
              <input
                v-model.number="storeSettings.freeShippingThreshold"
                type="number"
                min="0"
                step="1"
                class="field-input"
                :disabled="!authStore.isManager"
                data-testid="free-shipping-threshold-input"
              />
            </div>

            <div class="field-group">
              <label class="field-label">
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'رسوم التوصيل القياسية (ر.س)'
                    : 'Standard Delivery Fee (SAR)'
                }}
              </label>
              <input
                v-model.number="storeSettings.flatShippingFee"
                type="number"
                min="0"
                step="1"
                class="field-input"
                :disabled="!authStore.isManager"
                data-testid="flat-shipping-fee-input"
              />
            </div>

            <div class="field-group">
              <label class="field-label">
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'نسبة ضريبة القيمة المضافة (%)'
                    : 'ZATCA VAT Rate (%)'
                }}
              </label>
              <input
                v-model.number="storeSettings.taxRatePercent"
                type="number"
                min="0"
                max="100"
                step="0.5"
                class="field-input"
                :disabled="!authStore.isManager"
                data-testid="tax-rate-input"
              />
            </div>
          </div>

          <p class="hint-text">
            {{
              localeStore.currentLocale === 'ar'
                ? 'الأسعار المعروضة في المتجر شاملة للضريبة. أي تعديل في نسبة الضريبة يطبق فوراً على السلة والطلبات الجديدة دون التأثير على الفواتير والطلبات السابقة.'
                : 'Catalog prices include VAT. Changing the VAT rate updates active carts and new orders immediately without altering past orders or saved invoices.'
            }}
          </p>

          <!-- Online Payments & Maintenance Mode -->
          <div class="sub-settings-block">
            <h3 class="sub-block-title">
              {{ localeStore.dict.adminOrders.settingsPaymentHeading }}
            </h3>
            <div class="field-grid settings-inputs-grid">
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsProviderLabel
                }}</label>
                <select
                  v-model="storeSettings.onlinePaymentProvider"
                  class="field-input"
                  :disabled="!authStore.isManager"
                >
                  <option value="moyasar">Moyasar (Mada / Visa / MC / Apple Pay / STC Pay)</option>
                  <option value="mock">Mock Payment Simulator (Offline Testing)</option>
                </select>
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsReturnWindowLabel
                }}</label>
                <input
                  v-model.number="storeSettings.returnWindowDays"
                  type="number"
                  min="1"
                  max="90"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
            </div>

            <div class="methods-toggle-row">
              <label class="checkbox-label">
                <input
                  v-model="storeSettings.methodCard"
                  type="checkbox"
                  :disabled="!authStore.isManager"
                />
                <span>Mada / Card</span>
              </label>
              <label class="checkbox-label">
                <input
                  v-model="storeSettings.methodApplePay"
                  type="checkbox"
                  :disabled="!authStore.isManager"
                />
                <span>Apple Pay</span>
              </label>
              <label class="checkbox-label">
                <input
                  v-model="storeSettings.methodStcPay"
                  type="checkbox"
                  :disabled="!authStore.isManager"
                />
                <span>STC Pay</span>
              </label>
              <label class="checkbox-label">
                <input
                  v-model="storeSettings.methodPayAtStore"
                  type="checkbox"
                  :disabled="!authStore.isManager"
                />
                <span>Pay at Store (Pickup)</span>
              </label>
            </div>

            <label class="checkbox-label" style="margin-top: 10px">
              <input
                v-model="storeSettings.maintenanceEnabled"
                type="checkbox"
                :disabled="!authStore.isManager"
              />
              <span>{{ localeStore.dict.adminOrders.settingsMaintenanceEnabled }}</span>
            </label>

            <div
              v-if="storeSettings.maintenanceEnabled"
              class="field-grid settings-inputs-grid"
              style="margin-top: 10px"
            >
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsMaintenanceMsgAr
                }}</label>
                <input
                  v-model="storeSettings.maintenanceMessageAr"
                  dir="rtl"
                  type="text"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsMaintenanceMsgEn
                }}</label>
                <input
                  v-model="storeSettings.maintenanceMessageEn"
                  type="text"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
            </div>
          </div>

          <!-- Business Info & ZATCA Tax Entity -->
          <div class="sub-settings-block">
            <h3 class="sub-block-title">
              {{ localeStore.dict.adminOrders.settingsBusinessHeading }}
            </h3>
            <div
              v-if="!storeSettings.vatNumber || !storeSettings.legalNameAr"
              class="alert-banner alert-warn"
            >
              {{ localeStore.dict.adminOrders.settingsBusinessWarning }}
            </div>
            <div class="field-grid settings-inputs-grid">
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsLegalNameAr
                }}</label>
                <input
                  v-model="storeSettings.legalNameAr"
                  dir="rtl"
                  type="text"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsLegalNameEn
                }}</label>
                <input
                  v-model="storeSettings.legalNameEn"
                  type="text"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsVatNumber
                }}</label>
                <input
                  v-model="storeSettings.vatNumber"
                  type="text"
                  maxlength="15"
                  class="field-input mono"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsCrNumber
                }}</label>
                <input
                  v-model="storeSettings.crNumber"
                  type="text"
                  class="field-input mono"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsBusinessShortCode
                }}</label>
                <input
                  v-model="storeSettings.businessShortCode"
                  type="text"
                  maxlength="8"
                  class="field-input mono"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsAddressLineAr
                }}</label>
                <input
                  v-model="storeSettings.addressLineAr"
                  dir="rtl"
                  type="text"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsAddressLineEn
                }}</label>
                <input
                  v-model="storeSettings.addressLineEn"
                  type="text"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
            </div>
          </div>

          <!-- Support Contact & Private Staff Alert Email -->
          <div class="sub-settings-block">
            <h3 class="sub-block-title">
              {{ localeStore.dict.adminOrders.settingsSupportHeading }}
            </h3>
            <div class="field-grid settings-inputs-grid">
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsSupportPhone
                }}</label>
                <input
                  v-model="storeSettings.supportPhone"
                  type="text"
                  class="field-input mono"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsSupportWhatsapp
                }}</label>
                <input
                  v-model="storeSettings.supportWhatsapp"
                  type="text"
                  class="field-input mono"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsSupportEmail
                }}</label>
                <input
                  v-model="storeSettings.supportEmail"
                  type="email"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.settingsStaffAlertEmail
                }}</label>
                <input
                  v-model="storeSettings.staffAlertEmail"
                  type="email"
                  class="field-input"
                  :disabled="!authStore.isManager"
                />
              </div>
            </div>
          </div>

          <div v-if="authStore.isManager" class="settings-form-actions">
            <button
              type="submit"
              class="btn-primary"
              :disabled="storeSettingsSaving"
              data-testid="save-store-settings-btn"
            >
              {{
                storeSettingsSaving
                  ? localeStore.currentLocale === 'ar'
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : localeStore.currentLocale === 'ar'
                    ? 'حفظ إعدادات المتجر'
                    : 'Save Store Settings'
              }}
            </button>
          </div>
        </form>
      </section>

      <h2 class="section-heading">
        {{ localeStore.currentLocale === 'ar' ? 'المستودعات' : 'Warehouses' }}
      </h2>

      <div v-if="errorMessage" class="alert-banner alert-error">{{ errorMessage }}</div>
      <div v-if="successMessage" class="alert-banner alert-success">{{ successMessage }}</div>

      <!-- Loading Skeleton / Spinner -->
      <div v-if="loading" class="state-card">
        {{
          localeStore.currentLocale === 'ar' ? 'جاري تحميل المستودعات...' : 'Loading warehouses...'
        }}
      </div>

      <!-- 0-Warehouse Cold-Start Empty Card -->
      <div v-else-if="warehouses.length === 0" class="empty-card" data-testid="empty-warehouses">
        <h2 class="empty-title">
          {{
            localeStore.currentLocale === 'ar'
              ? 'لا توجد مستودعات مضافة بعد'
              : 'No warehouses configured yet'
          }}
        </h2>
        <p class="empty-copy">
          {{
            localeStore.currentLocale === 'ar'
              ? 'ستظهر جميع المنتجات كمخزون 0 (غير متوفر) حتى تقوم بإضافة مستودع واحد على الأقل.'
              : 'Products currently default to 0 stock (Out of Stock) until you add at least one warehouse.'
          }}
        </p>
        <button
          v-if="authStore.isManager"
          type="button"
          class="btn-primary"
          @click="openCreateModal"
        >
          {{ localeStore.currentLocale === 'ar' ? '+ إضافة أول مستودع' : '+ Add First Warehouse' }}
        </button>
      </div>

      <!-- Warehouses Table -->
      <div v-else class="table-card">
        <div class="table-scroll">
          <table class="warehouses-table">
            <thead>
              <tr>
                <th>
                  {{ localeStore.currentLocale === 'ar' ? 'اسم المستودع' : 'Warehouse Name' }}
                </th>
                <th>{{ localeStore.currentLocale === 'ar' ? 'المدينة' : 'City' }}</th>
                <th>{{ localeStore.currentLocale === 'ar' ? 'المعرف' : 'Code' }}</th>
                <th>{{ localeStore.currentLocale === 'ar' ? 'الترتيب' : 'Order' }}</th>
                <th>{{ localeStore.currentLocale === 'ar' ? 'الحالة' : 'Status' }}</th>
                <th v-if="authStore.isManager" class="actions-col">
                  {{ localeStore.currentLocale === 'ar' ? 'إجراءات' : 'Actions' }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="wh in warehouses"
                :key="wh._id"
                data-testid="warehouse-row"
                :class="{ 'is-clickable': authStore.isManager }"
                @click="onWarehouseRowClick(wh, $event)"
              >
                <td>
                  <div class="wh-names">
                    <span class="wh-name-primary">{{
                      localeStore.localize(wh.name, wh.code)
                    }}</span>
                    <span class="wh-name-secondary">{{ wh.name.en }} / {{ wh.name.ar }}</span>
                  </div>
                </td>
                <td>
                  <span v-if="wh.city?.en || wh.city?.ar">
                    {{ localeStore.localize(wh.city, wh.city?.en || wh.city?.ar || '') }}
                  </span>
                  <span v-else class="muted-dash">—</span>
                </td>
                <td>
                  <code class="wh-code">{{ wh.code }}</code>
                </td>
                <td>{{ wh.sortOrder ?? 0 }}</td>
                <td>
                  <span class="status-badge" :class="wh.isActive ? 'is-active' : 'is-inactive'">
                    {{
                      wh.isActive
                        ? localeStore.currentLocale === 'ar'
                          ? 'نشط'
                          : 'Active'
                        : localeStore.currentLocale === 'ar'
                          ? 'متوقف'
                          : 'Inactive'
                    }}
                  </span>
                </td>
                <td v-if="authStore.isManager" class="actions-col">
                  <div class="row-actions">
                    <button type="button" class="btn-outline" @click.stop="openEditModal(wh)">
                      {{ localeStore.currentLocale === 'ar' ? 'تعديل' : 'Edit' }}
                    </button>
                    <button type="button" class="btn-danger-outline" @click.stop="promptDelete(wh)">
                      {{ localeStore.currentLocale === 'ar' ? 'حذف' : 'Delete' }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Create / Edit Warehouse Modal -->
      <div v-if="isModalOpen" class="modal-backdrop" @click.self="closeModal">
        <div class="modal-box" role="dialog" aria-modal="true">
          <div class="modal-head">
            <h2 class="modal-title">
              {{
                editingWarehouseId
                  ? localeStore.currentLocale === 'ar'
                    ? 'تعديل مستودع'
                    : 'Edit Warehouse'
                  : localeStore.currentLocale === 'ar'
                    ? 'إضافة مستودع جديد'
                    : 'Add Warehouse'
              }}
            </h2>
            <button type="button" class="modal-close" @click="closeModal">✕</button>
          </div>

          <div class="modal-body">
            <div v-if="modalError" class="alert-banner alert-error">{{ modalError }}</div>

            <div class="field-grid">
              <div class="field-group">
                <label class="field-label">Warehouse Name [EN] *</label>
                <input
                  v-model="form.nameEn"
                  type="text"
                  class="field-input"
                  placeholder="e.g. Riyadh Main Store"
                  data-testid="wh-name-en"
                />
              </div>

              <div class="field-group">
                <label class="field-label">اسم المستودع [AR] *</label>
                <input
                  v-model="form.nameAr"
                  type="text"
                  dir="rtl"
                  class="field-input"
                  placeholder="مثال: مستودع الرياض الرئيسي"
                  data-testid="wh-name-ar"
                />
              </div>

              <div class="field-group">
                <label class="field-label">City [EN]</label>
                <input
                  v-model="form.cityEn"
                  type="text"
                  class="field-input"
                  placeholder="e.g. Riyadh"
                  data-testid="wh-city-en"
                />
              </div>

              <div class="field-group">
                <label class="field-label">المدينة [AR]</label>
                <input
                  v-model="form.cityAr"
                  type="text"
                  dir="rtl"
                  class="field-input"
                  placeholder="مثال: الرياض"
                  data-testid="wh-city-ar"
                />
              </div>

              <div class="field-group">
                <label class="field-label">
                  {{ localeStore.currentLocale === 'ar' ? 'ترتيب العرض' : 'Sort Order' }}
                </label>
                <input v-model.number="form.sortOrder" type="number" class="field-input" />
              </div>

              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.branchOtoCodeLabel
                }}</label>
                <input
                  v-model="form.otoPickupLocationCode"
                  type="text"
                  class="field-input mono"
                  placeholder="e.g. OTO_RUH_01"
                />
              </div>

              <div class="field-group field-span-2">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.branchShortCodeLabel
                }}</label>
                <div class="spl-inline-row">
                  <input
                    v-model="form.shortCode"
                    type="text"
                    maxlength="8"
                    class="field-input mono"
                    placeholder="RRRD2929"
                  />
                  <button
                    type="button"
                    class="btn-outline"
                    :disabled="branchSplLoading"
                    @click="fillBranchFromSpl"
                  >
                    {{ branchSplLoading ? '...' : localeStore.dict.adminOrders.branchLookupBtn }}
                  </button>
                </div>
              </div>

              <div class="field-group">
                <label class="field-label">{{ localeStore.dict.checkout.districtLabel }}</label>
                <input v-model="form.district" type="text" class="field-input" />
              </div>

              <div class="field-group">
                <label class="field-label">{{ localeStore.dict.checkout.streetLabel }}</label>
                <input v-model="form.street" type="text" class="field-input" />
              </div>

              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.checkout.buildingNumberLabel
                }}</label>
                <input v-model="form.buildingNumber" type="text" class="field-input mono" />
              </div>

              <div class="field-group">
                <label class="field-label">{{ localeStore.dict.checkout.postCodeLabel }}</label>
                <input v-model="form.postCode" type="text" class="field-input mono" />
              </div>

              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.branchWorkingNotesAr
                }}</label>
                <input v-model="form.workingNotesAr" dir="rtl" type="text" class="field-input" />
              </div>

              <div class="field-group">
                <label class="field-label">{{
                  localeStore.dict.adminOrders.branchWorkingNotesEn
                }}</label>
                <input v-model="form.workingNotesEn" type="text" class="field-input" />
              </div>

              <div class="field-group checkbox-group">
                <label class="checkbox-label">
                  <input v-model="form.isActive" type="checkbox" class="field-checkbox" />
                  <span>
                    {{
                      localeStore.currentLocale === 'ar'
                        ? 'مستودع نشط (يظهر في شاشات المخزون)'
                        : 'Active (visible in inventory and product stock columns)'
                    }}
                  </span>
                </label>
              </div>
            </div>

            <p v-if="!editingWarehouseId" class="hint-text">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'سيتم إنشاء المعرّف تلقائياً من الاسم الإنجليزي، وتعيين كميات المنتجات الحالية إلى 0 افتراضياً.'
                  : 'Warehouse code is generated automatically from the English name. Existing products default to 0 quantity in new warehouses.'
              }}
            </p>
          </div>

          <div class="modal-foot">
            <button type="button" class="btn-outline" @click="closeModal">
              {{ localeStore.currentLocale === 'ar' ? 'إلغاء' : 'Cancel' }}
            </button>
            <button
              type="button"
              class="btn-primary"
              :disabled="saving"
              data-testid="save-warehouse-btn"
              @click="saveWarehouse"
            >
              {{
                saving
                  ? localeStore.currentLocale === 'ar'
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : localeStore.currentLocale === 'ar'
                    ? 'حفظ المستودع'
                    : 'Save Warehouse'
              }}
            </button>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="deleteTarget" class="modal-backdrop" @click.self="cancelDelete">
        <div class="modal-box modal-box-sm" role="dialog" aria-modal="true">
          <div class="modal-head">
            <h2 class="modal-title">
              {{ localeStore.currentLocale === 'ar' ? 'تأكيد حذف المستودع' : 'Delete Warehouse' }}
            </h2>
            <button type="button" class="modal-close" @click="cancelDelete">✕</button>
          </div>
          <div class="modal-body">
            <div v-if="deleteError" class="alert-banner alert-error">{{ deleteError }}</div>
            <p class="confirm-copy">
              {{
                localeStore.currentLocale === 'ar'
                  ? `هل أنت متأكد من حذف مستودع "${deleteTarget.name.ar}"؟ سيتم إزالة كمياته من كافة المنتجات وإعادة احتساب إجمالي المخزون.`
                  : `Delete "${deleteTarget.name.en}"? Its stock entries will be removed from all products and product totals will be recalculated automatically.`
              }}
            </p>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn-outline" @click="cancelDelete">
              {{ localeStore.currentLocale === 'ar' ? 'تراجع' : 'Cancel' }}
            </button>
            <button
              type="button"
              class="btn-danger"
              :disabled="deleting"
              data-testid="confirm-delete-wh-btn"
              @click="confirmDeleteWarehouse"
            >
              {{
                deleting
                  ? localeStore.currentLocale === 'ar'
                    ? 'جاري الحذف...'
                    : 'Deleting...'
                  : localeStore.currentLocale === 'ar'
                    ? 'نعم، احذف المستودع'
                    : 'Yes, Delete'
              }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.business-settings-page {
  padding: 28px 32px;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid #e5e0dc;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #121110;
  margin: 0;
}

.section-heading {
  font-size: 0.95rem;
  font-weight: 700;
  color: #121110;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 0;
}

.btn-primary {
  background: #121110;
  color: #ffffff;
  border: 1px solid #121110;
  border-radius: 0px;
  padding: 10px 18px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:hover {
  background: #2c2824;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-outline {
  background: #ffffff;
  color: #121110;
  border: 1px solid #d5cec6;
  border-radius: 0px;
  padding: 6px 12px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-outline:hover {
  border-color: #121110;
}

.btn-danger-outline {
  background: #ffffff;
  color: #9e2a2b;
  border: 1px solid #d9b8b8;
  border-radius: 0px;
  padding: 6px 12px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-danger-outline:hover {
  border-color: #9e2a2b;
  background: #fdf6f6;
}

.btn-danger {
  background: #9e2a2b;
  color: #ffffff;
  border: 1px solid #9e2a2b;
  border-radius: 0px;
  padding: 9px 16px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.alert-banner {
  padding: 12px 16px;
  border: 1px solid;
  border-radius: 0px;
  font-size: 0.875rem;
}

.alert-error {
  background: #fdf6f6;
  border-color: #d9a3a3;
  color: #9e2a2b;
}

.alert-success {
  background: #f4f7f2;
  border-color: #b4c9aa;
  color: #2f5e2e;
}

.state-card,
.empty-card {
  background: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0px;
  padding: 40px 24px;
  text-align: center;
}

.empty-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #121110;
  margin: 0 0 8px 0;
}

.empty-copy {
  font-size: 0.875rem;
  color: #6b635b;
  margin: 0 0 20px 0;
}

.table-card {
  background: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0px;
}

.table-scroll {
  overflow-x: auto;
}

.warehouses-table {
  width: 100%;
  border-collapse: collapse;
  text-align: start;
}

.warehouses-table th,
.warehouses-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #ece7e2;
  font-size: 0.875rem;
  vertical-align: middle;
}

.warehouses-table th {
  background: #f9f7f5;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #5c544d;
}

.warehouses-table tbody tr.is-clickable {
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.warehouses-table tbody tr.is-clickable:hover {
  background: #faf8f7;
}

.wh-names {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wh-name-primary {
  font-weight: 600;
  color: #121110;
}

.wh-name-secondary {
  font-size: 0.75rem;
  color: #7c736b;
}

.wh-code {
  background: #f5f2ed;
  border: 1px solid #e5e0dc;
  padding: 2px 6px;
  font-size: 0.78rem;
}

.muted-dash {
  color: #9e968e;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid;
  border-radius: 0px;
}

.settings-section-card {
  background: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0px;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings-section-head {
  padding-bottom: 12px;
  border-bottom: 1px solid #ece7e2;
}

.settings-loading {
  font-size: 0.875rem;
  color: #6b635b;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings-checkbox-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.settings-inputs-grid {
  max-width: 640px;
}

.settings-form-actions {
  display: flex;
  justify-content: flex-start;
  padding-top: 4px;
}

.status-badge.is-active {
  background: #f4f7f2;
  border-color: #b4c9aa;
  color: #2f5e2e;
}

.status-badge.is-inactive {
  background: #f5f2ed;
  border-color: #d5cec6;
  color: #6b635b;
}

.actions-col {
  width: 160px;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(18, 17, 16, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1200;
}

.modal-box {
  background: #ffffff;
  border: 1px solid #121110;
  border-radius: 0px;
  width: 100%;
  max-width: 660px;
  max-height: 90vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.modal-box-sm {
  max-width: 460px;
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e0dc;
}

.modal-title {
  font-size: 1rem;
  font-weight: 700;
  margin: 0;
}

.modal-close {
  background: transparent;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  color: #6b635b;
}

.modal-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 600px) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.checkbox-group {
  grid-column: 1 / -1;
}

.field-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #4b443e;
}

.field-input {
  padding: 9px 11px;
  border: 1px solid #d5cec6;
  border-radius: 0px;
  font-size: 0.875rem;
  color: #121110;
  outline: none;
}

.field-input:focus {
  border-color: #121110;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  cursor: pointer;
}

.field-checkbox {
  width: 15px;
  height: 15px;
  accent-color: #121110;
}

.hint-text,
.confirm-copy {
  margin: 0;
  font-size: 0.82rem;
  color: #6b635b;
  line-height: 1.5;
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 20px;
  border-top: 1px solid #e5e0dc;
  background: #f9f7f5;
}

.sub-settings-block {
  padding-top: 16px;
  margin-top: 8px;
  border-top: 1px solid #e5e0dc;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sub-block-title {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: #121110;
}

.methods-toggle-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 22px;
}

.spl-inline-row {
  display: flex;
  gap: 8px;
}

.spl-inline-row .field-input {
  flex: 1;
}

.field-span-2 {
  grid-column: 1 / -1;
}

.alert-warn {
  background: #fffbeb;
  border: 1px solid #fcd34d;
  color: #92400e;
  padding: 10px 12px;
  font-size: 0.84rem;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
</style>
