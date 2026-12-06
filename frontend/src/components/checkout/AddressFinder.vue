<!--
  @component AddressFinder
  @description Vertical KSA National Address selector: Saved Addresses -> Interactive Map Pin ->
  National Short Code (SPL/OTO lookup) -> Expandable Manual Entry with optional map verification.
-->

<script setup lang="ts">
import { computed, ref } from 'vue'
import { KSA_CITIES, findKsaCityByName } from '@/constants/ksaCities'
import { useAuthStore } from '@/stores/authStore'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import type { SavedAddressDto } from '@/types/auth'
import type { NormalizedAddressResult, OrderDeliveryAddress } from '@/types/order'
import AddressMapPicker from './AddressMapPicker.vue'

const props = defineProps<{
  modelValue: OrderDeliveryAddress
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: OrderDeliveryAddress): void
}>()

const localeStore = useLocaleStore()
const authStore = useAuthStore()
const checkoutStore = useCheckoutStore()

const shortCodeInput = ref(props.modelValue.shortCode || '')
const lookingUpShortCode = ref(false)
const verifyingPin = ref(false)
const searchingManual = ref(false)
const showManualFields = ref(
  Boolean(props.modelValue.street || props.modelValue.district || props.modelValue.notes),
)
const feedbackMsg = ref('')
const feedbackKind = ref<'info' | 'success' | 'warn' | 'error'>('info')

const SHORT_CODE_REGEX = /^[A-Z]{4}\d{4}$/

const savedAddresses = computed(() => authStore.user?.addresses || [])

function updateAddress(patch: Partial<OrderDeliveryAddress>) {
  emit('update:modelValue', {
    ...props.modelValue,
    ...patch,
  })
}

function localizedField(field?: { ar: string; en: string } | string): string {
  if (!field) return ''
  if (typeof field === 'string') return field
  return localeStore.localize(field) || field.en || field.ar || ''
}

function normalizeCityValue(cityEnOrAr: string): string {
  const match = findKsaCityByName(cityEnOrAr)
  return match ? match.value : cityEnOrAr.trim() || 'Riyadh'
}

function applyNormalizedResult(
  addr: NormalizedAddressResult,
  verification: 'short_code' | 'pin' | 'search',
) {
  const cityStr = normalizeCityValue(addr.city.en || addr.city.ar)
  const nextShort = addr.shortCode ? addr.shortCode.toUpperCase() : props.modelValue.shortCode || ''
  if (nextShort) shortCodeInput.value = nextShort

  updateAddress({
    shortCode: nextShort,
    city: cityStr,
    district: localizedField(addr.district),
    street: localizedField(addr.street),
    buildingNumber: addr.buildingNumber || '',
    postCode: addr.postCode || '',
    additionalNumber: addr.additionalNumber || '',
    location: { lat: addr.lat, lng: addr.lng },
    verification,
    needsReview: false,
  })
  showManualFields.value = true
}

function selectSavedAddress(saved: SavedAddressDto) {
  feedbackMsg.value = ''
  if (saved.shortCode) shortCodeInput.value = saved.shortCode
  updateAddress({
    shortCode: saved.shortCode || '',
    city: normalizeCityValue(saved.city),
    district: saved.district || '',
    street: saved.street || '',
    buildingNumber: saved.buildingNumber || '',
    postCode: saved.postCode || '',
    additionalNumber: saved.additionalNumber || '',
    notes: saved.notes || '',
    location: saved.location || null,
    verification: saved.verification || (saved.shortCode ? 'short_code' : 'manual'),
    needsReview: Boolean(saved.needsReview),
  })
  showManualFields.value = true
}

async function handlePinMoved(coords: { lat: number; lng: number }) {
  verifyingPin.value = true
  feedbackMsg.value = ''
  updateAddress({ location: coords, verification: 'pin', needsReview: false })

  try {
    const res = await checkoutStore.reverseGeocode(coords.lat, coords.lng)
    if (res.status === 'outside_ksa') {
      feedbackKind.value = 'error'
      feedbackMsg.value = localeStore.dict.checkout.mapOutsideKsaError
      return
    }
    if (res.status === 'ok' && res.address) {
      applyNormalizedResult(res.address, 'pin')
      feedbackKind.value = 'success'
      feedbackMsg.value = localeStore.dict.checkout.shortCodeVerifiedBadge
    }
  } catch {
    // Keep pin coordinates safely even if reverse geocoder times out
  } finally {
    verifyingPin.value = false
  }
}

function handleOutsideKsa() {
  feedbackKind.value = 'error'
  feedbackMsg.value = localeStore.dict.checkout.mapOutsideKsaError
}

async function handleShortCodeLookup() {
  feedbackMsg.value = ''
  const cleaned = shortCodeInput.value.replace(/\s+/g, '').toUpperCase()
  shortCodeInput.value = cleaned

  if (!SHORT_CODE_REGEX.test(cleaned)) {
    feedbackKind.value = 'error'
    feedbackMsg.value = localeStore.dict.checkout.shortCodeFormatError
    return
  }

  lookingUpShortCode.value = true
  try {
    const res = await checkoutStore.lookupShortCode(cleaned)
    if (res.status === 'ok' && res.address) {
      applyNormalizedResult(res.address, 'short_code')
      feedbackKind.value = 'success'
      feedbackMsg.value = `${localeStore.dict.checkout.shortCodeVerifiedBadge} (${cleaned})`
    } else {
      updateAddress({ shortCode: cleaned })
      showManualFields.value = true
      feedbackKind.value = 'warn'
      feedbackMsg.value = localeStore.dict.checkout.shortCodeNotFound
    }
  } catch (err) {
    feedbackKind.value = 'error'
    feedbackMsg.value =
      err instanceof Error ? err.message : localeStore.dict.checkout.shortCodeNotFound
  } finally {
    lookingUpShortCode.value = false
  }
}

async function handleVerifyManualOnMap() {
  feedbackMsg.value = ''
  searchingManual.value = true
  try {
    const res = await checkoutStore.searchAddress({
      city: props.modelValue.city,
      district: props.modelValue.district,
      street: props.modelValue.street,
      buildingNumber: props.modelValue.buildingNumber || '',
      postCode: props.modelValue.postCode || '',
    })
    if (res.status === 'ok' && res.results && res.results.length > 0 && res.results[0]) {
      applyNormalizedResult(res.results[0], 'search')
      feedbackKind.value = 'success'
      feedbackMsg.value = localeStore.dict.checkout.manualVerifiedHint
    } else {
      const cityObj = findKsaCityByName(props.modelValue.city)
      updateAddress({
        verification: 'manual',
        needsReview: true,
        ...(cityObj && !props.modelValue.location
          ? { location: { lat: cityObj.lat, lng: cityObj.lng } }
          : {}),
      })
      feedbackKind.value = 'warn'
      feedbackMsg.value = localeStore.dict.checkout.manualUnverifiedWarn
    }
  } catch {
    updateAddress({ verification: 'manual', needsReview: true })
    feedbackKind.value = 'warn'
    feedbackMsg.value = localeStore.dict.checkout.manualUnverifiedWarn
  } finally {
    searchingManual.value = false
  }
}

function handleCityChange(nextCity: string) {
  const cityObj = findKsaCityByName(nextCity)
  updateAddress({
    city: nextCity,
    verification: 'manual',
    needsReview: true,
    ...(cityObj ? { location: { lat: cityObj.lat, lng: cityObj.lng } } : {}),
  })
}

function onCitySelect(event: Event) {
  const target = event.target as HTMLSelectElement | null
  if (target) handleCityChange(target.value)
}

function onTextFieldInput(
  field: 'district' | 'street' | 'buildingNumber' | 'postCode' | 'additionalNumber' | 'notes',
  event: Event,
  markManualIfNoShortCode = false,
) {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement | null
  if (!target) return
  const patch: Partial<OrderDeliveryAddress> = { [field]: target.value }
  if (markManualIfNoShortCode) {
    patch.verification = props.modelValue.shortCode ? props.modelValue.verification : 'manual'
    patch.needsReview = !props.modelValue.shortCode
  }
  updateAddress(patch)
}
</script>

<template>
  <div class="address-finder">
    <!-- Saved Addresses (if authenticated & has saved addresses) -->
    <div v-if="savedAddresses.length > 0" class="saved-addresses-block">
      <p class="sub-label">{{ localeStore.dict.checkout.savedAddressesLabel }}</p>
      <div class="saved-pills-grid">
        <button
          v-for="(addr, idx) in savedAddresses"
          :key="addr._id || idx"
          type="button"
          class="saved-address-btn"
          :class="{
            active:
              modelValue.city === normalizeCityValue(addr.city) &&
              modelValue.street === (addr.street || '') &&
              modelValue.shortCode === (addr.shortCode || ''),
          }"
          @click="selectSavedAddress(addr)"
        >
          <strong>{{ addr.label || addr.city }}</strong>
          <span class="saved-meta">
            {{ [addr.shortCode, addr.district, addr.street].filter(Boolean).join(' • ') }}
          </span>
        </button>
      </div>
    </div>

    <!-- Step 1: Map Pin Picker -->
    <AddressMapPicker
      :model-value="modelValue.location"
      @pin-moved="handlePinMoved"
      @outside-ksa="handleOutsideKsa"
    />

    <!-- Step 2: Saudi Short Address Code Lookup -->
    <div class="short-code-box">
      <div class="short-code-header">
        <label class="field-label" for="splShortCode">
          {{ localeStore.dict.checkout.shortCodeLabel }}
        </label>
        <span class="short-code-hint">{{ localeStore.dict.checkout.shortCodeHint }}</span>
      </div>
      <div class="short-code-row">
        <input
          id="splShortCode"
          v-model="shortCodeInput"
          type="text"
          maxlength="8"
          class="text-input mono uppercase-input"
          :placeholder="localeStore.dict.checkout.shortCodePlaceholder"
          @input="
            updateAddress({
              shortCode: shortCodeInput.replace(/\s+/g, '').toUpperCase(),
            })
          "
        />
        <button
          type="button"
          class="lookup-btn"
          :disabled="lookingUpShortCode"
          @click="handleShortCodeLookup"
        >
          {{ lookingUpShortCode ? '...' : localeStore.dict.checkout.shortCodeFindBtn }}
        </button>
      </div>
    </div>

    <!-- Live Verification Feedback Banner -->
    <p v-if="feedbackMsg" class="finder-feedback" :class="`kind-${feedbackKind}`">
      {{ feedbackMsg }}
    </p>
    <p v-else-if="verifyingPin" class="finder-feedback kind-info">...</p>

    <!-- Step 3: Expandable Manual Address Entry -->
    <div class="manual-toggle-row">
      <button type="button" class="manual-toggle-btn" @click="showManualFields = !showManualFields">
        <span>
          {{
            showManualFields
              ? localeStore.dict.checkout.manualToggleHide
              : localeStore.dict.checkout.manualToggleShow
          }}
        </span>
        <span class="toggle-sign">{{ showManualFields ? '−' : '+' }}</span>
      </button>
    </div>

    <div v-if="showManualFields" class="manual-fields-panel">
      <div class="fields-grid-2">
        <div class="field-group">
          <label class="field-label">{{ localeStore.dict.checkout.cityLabel }}</label>
          <select :value="modelValue.city" class="select-input" @change="onCitySelect">
            <option value="">{{ localeStore.dict.checkout.cityPlaceholder }}</option>
            <option v-for="c in KSA_CITIES" :key="c.value" :value="c.value">
              {{ localeStore.currentLocale === 'ar' ? `${c.ar} (${c.en})` : c.en }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label class="field-label">{{ localeStore.dict.checkout.districtLabel }}</label>
          <input
            :value="modelValue.district"
            type="text"
            class="text-input"
            @input="onTextFieldInput('district', $event, true)"
          />
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">{{ localeStore.dict.checkout.streetLabel }}</label>
        <input
          :value="modelValue.street"
          type="text"
          class="text-input"
          @input="onTextFieldInput('street', $event, true)"
        />
      </div>

      <div class="fields-grid-3">
        <div class="field-group">
          <label class="field-label">{{ localeStore.dict.checkout.buildingNumberLabel }}</label>
          <input
            :value="modelValue.buildingNumber || ''"
            type="text"
            class="text-input mono"
            @input="onTextFieldInput('buildingNumber', $event)"
          />
        </div>
        <div class="field-group">
          <label class="field-label">{{ localeStore.dict.checkout.postCodeLabel }}</label>
          <input
            :value="modelValue.postCode || ''"
            type="text"
            class="text-input mono"
            @input="onTextFieldInput('postCode', $event)"
          />
        </div>
        <div class="field-group">
          <label class="field-label">{{ localeStore.dict.checkout.additionalNumberLabel }}</label>
          <input
            :value="modelValue.additionalNumber || ''"
            type="text"
            class="text-input mono"
            @input="onTextFieldInput('additionalNumber', $event)"
          />
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">{{ localeStore.dict.checkout.notesLabel }}</label>
        <textarea
          :value="modelValue.notes || ''"
          rows="2"
          class="textarea-input"
          @input="onTextFieldInput('notes', $event)"
        />
      </div>

      <div class="verify-manual-row">
        <button
          type="button"
          class="verify-manual-btn"
          :disabled="searchingManual || !modelValue.city"
          @click="handleVerifyManualOnMap"
        >
          {{ searchingManual ? '...' : localeStore.dict.checkout.manualVerifyBtn }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.address-finder {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.saved-addresses-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.sub-label {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--kz-obsidian, #0a0a0a);
}

.saved-pills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.5rem;
}

.saved-address-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.2rem;
  padding: 0.65rem 0.75rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  text-align: start;
  cursor: pointer;
}

.saved-address-btn.active {
  border-color: var(--kz-gold, #c5a059);
  background: var(--kz-surface-stone, #f5f3ef);
}

.saved-address-btn strong {
  font-size: 0.85rem;
  color: var(--kz-obsidian, #0a0a0a);
}

.saved-meta {
  font-size: 0.75rem;
  color: var(--kz-text-secondary, #555555);
}

.short-code-box {
  padding: 0.85rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.short-code-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.45rem;
}

.short-code-hint {
  font-size: 0.74rem;
  color: var(--kz-text-muted, #777777);
}

.short-code-row {
  display: flex;
  gap: 0.5rem;
}

.lookup-btn {
  padding: 0.6rem 1rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  font-size: 0.84rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.lookup-btn:hover:not(:disabled) {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.finder-feedback {
  margin: 0;
  padding: 0.55rem 0.75rem;
  font-size: 0.8rem;
  border: 1px solid var(--kz-border, #e5e2dc);
}

.finder-feedback.kind-success {
  background: #f0fdf4;
  border-color: #86efac;
  color: #166534;
}

.finder-feedback.kind-warn {
  background: #fffbeb;
  border-color: #fcd34d;
  color: #92400e;
}

.finder-feedback.kind-error {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #991b1b;
}

.finder-feedback.kind-info {
  background: var(--kz-surface-stone, #f5f3ef);
  color: var(--kz-text-secondary, #555555);
}

.manual-toggle-row {
  border-top: 1px solid var(--kz-border, #e5e2dc);
  padding-top: 0.5rem;
}

.manual-toggle-btn {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.6rem 0.75rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--kz-obsidian, #0a0a0a);
  cursor: pointer;
}

.manual-fields-panel {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 0.9rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.fields-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.fields-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--kz-obsidian, #0a0a0a);
}

.text-input,
.select-input,
.textarea-input {
  width: 100%;
  padding: 0.6rem 0.7rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-size: 0.86rem;
  color: var(--kz-obsidian, #0a0a0a);
  box-sizing: border-box;
}

.text-input:focus,
.select-input:focus,
.textarea-input:focus {
  outline: none;
  border-color: var(--kz-gold, #c5a059);
}

.uppercase-input {
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.verify-manual-row {
  display: flex;
  justify-content: flex-end;
}

.verify-manual-btn {
  padding: 0.5rem 0.95rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--kz-obsidian, #0a0a0a);
  cursor: pointer;
}

.verify-manual-btn:hover:not(:disabled) {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
}

@media (max-width: 640px) {
  .fields-grid-2,
  .fields-grid-3 {
    grid-template-columns: 1fr;
  }
}
</style>
