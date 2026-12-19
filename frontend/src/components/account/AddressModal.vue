<!--
  @component AddressModal
  @description Sharp 0px modal for creating or editing a saved customer address in the
  Account Profile Address Book. Reuses Phase 05 AddressFinder.vue (Map / Short Code / Manual).
-->

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useLocaleStore } from '@/stores/locale'
import { useAuthStore } from '@/stores/authStore'
import AddressFinder from '@/components/checkout/AddressFinder.vue'
import type { OrderDeliveryAddress } from '@/types/order'
import type { SavedAddressRecord } from '@/types/support'

const props = defineProps<{
  open: boolean
  editingAddress?: SavedAddressRecord | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved', addresses: SavedAddressRecord[]): void
}>()

const localeStore = useLocaleStore()
const authStore = useAuthStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const label = ref('')
const isDefault = ref(false)
const saving = ref(false)
const errorMsg = ref('')

const addressDraft = ref<OrderDeliveryAddress>({
  shortCode: '',
  city: 'Riyadh',
  district: '',
  street: '',
  buildingNumber: '',
  postCode: '',
  additionalNumber: '',
  notes: '',
  location: null,
  verification: 'pin',
  needsReview: false,
})

watch(
  () => [props.open, props.editingAddress] as const,
  ([isOpen, addr]) => {
    if (!isOpen) return
    errorMsg.value = ''
    if (addr) {
      label.value = addr.label || ''
      isDefault.value = Boolean(addr.isDefault)
      addressDraft.value = {
        shortCode: addr.shortCode || '',
        city: addr.city || 'Riyadh',
        district: addr.district || '',
        street: addr.street || '',
        buildingNumber: addr.buildingNumber || '',
        postCode: addr.postCode || '',
        additionalNumber: addr.additionalNumber || '',
        notes: addr.notes || '',
        location: addr.location || null,
        verification: addr.verification || 'manual',
        needsReview: Boolean(addr.needsReview),
      }
    } else {
      label.value = ''
      isDefault.value = false
      addressDraft.value = {
        shortCode: '',
        city: 'Riyadh',
        district: '',
        street: '',
        buildingNumber: '',
        postCode: '',
        additionalNumber: '',
        notes: '',
        location: null,
        verification: 'pin',
        needsReview: false,
      }
    }
  },
  { immediate: true },
)

async function handleSave() {
  if (!addressDraft.value.city?.trim()) {
    errorMsg.value = localeStore.isRtl ? 'المدينة مطلوبة' : 'City is required'
    return
  }
  saving.value = true
  errorMsg.value = ''
  try {
    const isEdit = Boolean(props.editingAddress?._id)
    const url = isEdit
      ? `${API_BASE}/api/account/addresses/${encodeURIComponent(props.editingAddress!._id)}`
      : `${API_BASE}/api/account/addresses`
    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: authStore.getSessionHeaders(true),
      body: JSON.stringify({
        ...addressDraft.value,
        label: label.value.trim(),
        isDefault: isDefault.value,
      }),
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Failed to save address')
    }
    emit('saved', (data.addresses || []) as SavedAddressRecord[])
    emit('close')
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Failed to save address'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="open" class="modal-backdrop" @click.self="emit('close')">
    <div
      class="modal-card"
      role="dialog"
      aria-modal="true"
      :dir="localeStore.isRtl ? 'rtl' : 'ltr'"
    >
      <header class="modal-head">
        <h3>
          {{
            editingAddress
              ? localeStore.isRtl
                ? 'تعديل العنوان'
                : 'Edit Address'
              : localeStore.isRtl
                ? 'إضافة عنوان جديد'
                : 'Add New Address'
          }}
        </h3>
        <button type="button" class="close-x" @click="emit('close')">✕</button>
      </header>

      <div class="modal-body">
        <div v-if="errorMsg" class="err-box">{{ errorMsg }}</div>

        <label class="field-label">
          {{
            localeStore.isRtl
              ? 'تسمية العنوان (مثال: المنزل، المكتب)'
              : 'Address Label (e.g. Home, Office)'
          }}
        </label>
        <input
          v-model="label"
          type="text"
          class="field-input"
          :placeholder="localeStore.isRtl ? 'المنزل' : 'Home'"
        />

        <div class="finder-wrap">
          <AddressFinder v-model="addressDraft" />
        </div>

        <label class="check-row">
          <input v-model="isDefault" type="checkbox" />
          <span>{{ localeStore.isRtl ? 'تعيين كعنوان افتراضي' : 'Set as default address' }}</span>
        </label>
      </div>

      <footer class="modal-foot">
        <button type="button" class="btn-outline" :disabled="saving" @click="emit('close')">
          {{ localeStore.isRtl ? 'إلغاء' : 'Cancel' }}
        </button>
        <button type="button" class="btn-solid" :disabled="saving" @click="handleSave">
          {{ saving ? '...' : localeStore.isRtl ? 'حفظ العنوان' : 'Save Address' }}
        </button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 10, 0.55);
  z-index: 250;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-card {
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  background: #ffffff;
  border: 1px solid #0a0a0a;
  display: flex;
  flex-direction: column;
}

.modal-head {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e5e2dc;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-head h3 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
}

.close-x {
  background: none;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  color: #0a0a0a;
}

.modal-body {
  padding: 1.25rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.err-box {
  padding: 0.75rem;
  border: 1px solid #b91c1c;
  background: #fef2f2;
  color: #991b1b;
  font-size: 0.88rem;
}

.field-label {
  font-size: 0.82rem;
  font-weight: 700;
  color: #0a0a0a;
}

.field-input {
  width: 100%;
  padding: 0.65rem 0.85rem;
  border: 1px solid #d4cfc7;
  background: #ffffff;
  font-size: 0.92rem;
}

.finder-wrap {
  border-top: 1px solid #e5e2dc;
  padding-top: 0.75rem;
}

.check-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.88rem;
  cursor: pointer;
}

.modal-foot {
  padding: 0.9rem 1.25rem;
  border-top: 1px solid #e5e2dc;
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
}

.btn-outline {
  padding: 0.6rem 1.1rem;
  border: 1px solid #0a0a0a;
  background: #ffffff;
  color: #0a0a0a;
  font-weight: 600;
  cursor: pointer;
}

.btn-solid {
  padding: 0.6rem 1.25rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}
</style>
