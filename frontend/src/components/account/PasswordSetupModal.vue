<!--
  @component PasswordSetupModal.vue
  @description Post-guest-checkout modal allowing buyers to optionally establish an account password
  with live complexity meter indicators, matching Karizma 90-degree geometric styling.
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'

const emit = defineEmits(['close', 'success'])

const authStore = useAuthStore()
const localeStore = useLocaleStore()

const newPassword = ref('')
const confirmPassword = ref('')
const showNewPassword = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const isLoading = ref(false)

// Complexity indicators
const hasMinLength = computed(() => newPassword.value.length >= 8)
const hasUpper = computed(() => /[A-Z]/.test(newPassword.value))
const hasLower = computed(() => /[a-z]/.test(newPassword.value))
const hasDigit = computed(() => /[0-9]/.test(newPassword.value))
const hasSymbol = computed(() => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(newPassword.value))

const strengthTier = computed(() => {
  if (!newPassword.value) return 0
  let score = 0
  if (hasMinLength.value) score++
  if (hasUpper.value && hasLower.value) score++
  if (hasDigit.value) score++
  if (hasSymbol.value) score++
  return score
})

const strengthLevel = computed<'empty' | 'weak' | 'fair' | 'strong' | 'very-strong'>(() => {
  if (!newPassword.value) return 'empty'
  if (strengthTier.value <= 1) return 'weak'
  if (strengthTier.value === 2) return 'fair'
  if (strengthTier.value === 3) return 'strong'
  return 'very-strong'
})

const strengthLabel = computed(() => {
  const d = localeStore.dict.auth
  switch (strengthLevel.value) {
    case 'weak':
      return d.strengthWeak
    case 'fair':
      return d.strengthMedium
    case 'strong':
      return d.strengthStrong
    case 'very-strong':
      return d.strengthVeryStrong
    default:
      return '—'
  }
})

const passwordsMatch = computed(() => {
  return newPassword.value.length > 0 && newPassword.value === confirmPassword.value
})

const isFormValid = computed(() => {
  return (
    hasMinLength.value &&
    hasUpper.value &&
    hasLower.value &&
    hasDigit.value &&
    hasSymbol.value &&
    passwordsMatch.value
  )
})

const handlePasswordSubmit = async () => {
  if (!isFormValid.value) return
  errorMessage.value = null
  successMessage.value = null
  isLoading.value = true

  try {
    await authStore.setPassword(newPassword.value)
    successMessage.value = localeStore.isRtl
      ? 'تم تحديث كلمة المرور بنجاح!'
      : 'Password set successfully!'
    setTimeout(() => {
      emit('success')
      emit('close')
    }, 1000)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to update password'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="modal-scrim-overlay" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div
      class="modal-dialog-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwd-modal-title"
    >
      <div class="gold-top-bar"></div>

      <!-- Close Button -->
      <button
        type="button"
        class="modal-close-btn"
        aria-label="Close dialog"
        @click="emit('close')"
      >
        ✕
      </button>

      <!-- Modal Header -->
      <div class="modal-header">
        <div class="lock-emblem-badge">
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="3" y="11" width="18" height="11" rx="0" ry="0" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <div class="header-titles">
          <h2 id="pwd-modal-title" class="modal-title">
            {{ localeStore.isRtl ? 'تعيين كلمة مرور الحساب' : 'Set Direct Account Password' }}
          </h2>
          <p class="modal-subtitle">
            {{
              localeStore.isRtl
                ? 'قم بتعيين كلمة مرور مباشرة لتسجيل الدخول مستقبلاً ومتابعة طلباتك.'
                : 'Configure a direct password to sign in later and track your orders.'
            }}
          </p>
        </div>
      </div>

      <!-- Alert Banners -->
      <div v-if="errorMessage" class="modal-error-banner" role="alert">
        {{ errorMessage }}
      </div>
      <div v-if="successMessage" class="modal-success-banner" role="status">
        ✓ {{ successMessage }}
      </div>

      <!-- Password Setup Form -->
      <form class="modal-form" @submit.prevent="handlePasswordSubmit">
        <!-- New Password -->
        <div class="form-group">
          <label for="modal-new-pwd" class="form-label">
            {{ localeStore.dict.auth.passwordLabel }} *
          </label>
          <div class="input-wrapper">
            <input
              id="modal-new-pwd"
              v-model="newPassword"
              :type="showNewPassword ? 'text' : 'password'"
              class="form-input"
              :placeholder="localeStore.dict.auth.passwordPlaceholder"
              required
            />
            <button
              type="button"
              class="visibility-toggle-btn"
              :aria-label="showNewPassword ? 'Hide password' : 'Show password'"
              @click="showNewPassword = !showNewPassword"
            >
              <svg
                v-if="!showNewPassword"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path
                  d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
                />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            </button>
          </div>
        </div>

        <!-- 4-Segment Password Strength Meter -->
        <div class="strength-meter-card">
          <div class="meter-header">
            <span class="meter-tier-text">
              {{ localeStore.dict.auth.strengthLabel }}
            </span>
            <span class="meter-tier-badge" :class="`level-${strengthLevel}`">{{
              strengthLabel
            }}</span>
          </div>
          <div class="meter-bars-row">
            <div
              class="bar-segment"
              :class="[`level-${strengthLevel}`, { 'is-active': newPassword.length > 0 }]"
            ></div>
            <div
              class="bar-segment"
              :class="[`level-${strengthLevel}`, { 'is-active': strengthTier >= 2 }]"
            ></div>
            <div
              class="bar-segment"
              :class="[`level-${strengthLevel}`, { 'is-active': strengthTier >= 3 }]"
            ></div>
            <div
              class="bar-segment"
              :class="[`level-${strengthLevel}`, { 'is-active': strengthTier >= 4 }]"
            ></div>
          </div>
          <div class="meter-criteria-list">
            <div class="criterion" :class="{ 'is-valid': hasMinLength }">
              <span>{{ hasMinLength ? '✓' : '○' }}</span>
              <span>{{ localeStore.dict.auth.reqMinLength }}</span>
            </div>
            <div class="criterion" :class="{ 'is-valid': hasUpper && hasLower }">
              <span>{{ hasUpper && hasLower ? '✓' : '○' }}</span>
              <span>{{ localeStore.dict.auth.reqUppercase }}</span>
            </div>
            <div class="criterion" :class="{ 'is-valid': hasDigit }">
              <span>{{ hasDigit ? '✓' : '○' }}</span>
              <span>{{ localeStore.dict.auth.reqNumber }}</span>
            </div>
            <div class="criterion" :class="{ 'is-valid': hasSymbol }">
              <span>{{ hasSymbol ? '✓' : '○' }}</span>
              <span>{{ localeStore.dict.auth.reqSymbol }}</span>
            </div>
          </div>
        </div>

        <!-- Confirm Password -->
        <div class="form-group">
          <label for="modal-confirm-pwd" class="form-label">
            {{ localeStore.dict.auth.confirmPasswordLabel }} *
          </label>
          <div class="input-wrapper">
            <input
              id="modal-confirm-pwd"
              v-model="confirmPassword"
              type="password"
              class="form-input"
              :placeholder="localeStore.dict.auth.passwordPlaceholder"
              required
            />
            <span v-if="passwordsMatch" class="match-check-icon">✓</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="modal-actions-footer">
          <button type="button" class="cancel-btn" @click="emit('close')">
            {{ localeStore.isRtl ? 'إلغاء' : 'Cancel' }}
          </button>
          <button type="submit" class="submit-btn" :disabled="!isFormValid || isLoading">
            <span v-if="isLoading">⏳</span>
            <span>
              {{ localeStore.isRtl ? 'حفظ كلمة المرور' : 'Confirm & Save Password' }}
            </span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
*,
*::before,
*::after {
  border-radius: 0px !important;
  box-sizing: border-box;
}

.modal-scrim-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background-color: rgba(18, 17, 16, 0.65);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  font-family:
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
}

.modal-dialog-card {
  width: 100%;
  max-width: 500px;
  background-color: #ffffff;
  color: var(--kz-obsidian, #121110);
  border: 1px solid #e5e0dc;
  padding: 2.25rem 2rem;
  position: relative;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
}

.gold-top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background-color: var(--kz-gold, #c5a880);
}

.modal-close-btn {
  position: absolute;
  top: 1.25rem;
  inset-inline-end: 1.25rem;
  background: transparent;
  border: none;
  font-size: 1rem;
  color: #7f766a;
  cursor: pointer;
  padding: 0.25rem;
}

.modal-close-btn:hover {
  color: var(--kz-obsidian, #121110);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.lock-emblem-badge {
  width: 44px;
  height: 44px;
  background-color: rgba(197, 168, 128, 0.15);
  color: var(--kz-gold, #c5a880);
  border: 1px solid var(--kz-gold, #c5a880);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-titles {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.modal-title {
  font-size: 1.35rem;
  font-weight: 500;
  margin: 0;
  font-family: 'Playfair Display', serif;
  color: var(--kz-obsidian, #121110);
}

.modal-subtitle {
  font-size: 0.78rem;
  color: #7f766a;
  margin: 0;
  line-height: 1.45;
}

.modal-error-banner {
  background-color: #ffdad6;
  color: #ba1a1a;
  padding: 0.65rem 0.85rem;
  font-size: 0.75rem;
  margin-bottom: 1rem;
  border: 1px solid #ffb4ab;
}

.modal-success-banner {
  background-color: #d1e7dd;
  color: #0f5132;
  padding: 0.65rem 0.85rem;
  font-size: 0.75rem;
  margin-bottom: 1rem;
  border: 1px solid #badbcc;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.form-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--kz-obsidian, #121110);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
}

.form-input {
  width: 100%;
  height: 2.65rem;
  padding: 0 0.85rem;
  background: transparent;
  border: none;
  font-size: 0.82rem;
  color: var(--kz-obsidian, #121110);
  outline: none;
}

.visibility-toggle-btn {
  position: absolute;
  inset-inline-end: 0.5rem;
  background: transparent;
  border: none;
  color: #7f766a;
  cursor: pointer;
  padding: 0.35rem;
}

.match-check-icon {
  position: absolute;
  inset-inline-end: 0.75rem;
  color: #2e7d32;
  font-weight: 700;
  font-size: 0.9rem;
}

/* Strength Meter Card */
.strength-meter-card {
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.meter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.72rem;
}

.meter-tier-text {
  color: #5e5852;
}

.meter-tier-text strong {
  color: var(--kz-obsidian, #121110);
}

.meter-tier-badge {
  font-size: 0.7rem;
  font-weight: 700;
  color: #7f766a;
}

.meter-tier-badge.level-weak {
  color: #ba1a1a;
}

.meter-tier-badge.level-fair {
  color: #b45309;
}

.meter-tier-badge.level-strong {
  color: #2e7d32;
}

.meter-tier-badge.level-very-strong {
  color: #15803d;
}

.meter-bars-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.35rem;
  height: 4px;
}

.bar-segment {
  background-color: #e5e0dc;
  height: 100%;
  transition: background-color 0.2s ease;
}

.bar-segment.is-active.level-weak {
  background-color: #ba1a1a;
}

.bar-segment.is-active.level-fair {
  background-color: #d97706;
}

.bar-segment.is-active.level-strong {
  background-color: #2e7d32;
}

.bar-segment.is-active.level-very-strong {
  background-color: #15803d;
}

.meter-criteria-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.35rem 0.5rem;
  padding-top: 0.2rem;
}

.criterion {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.68rem;
  color: #7f766a;
}

.criterion.is-valid {
  color: #2e7d32;
  font-weight: 600;
}

/* Actions Footer */
.modal-actions-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 0.5rem;
}

.cancel-btn {
  height: 2.65rem;
  padding: 0 1.25rem;
  background: transparent;
  border: 1px solid #e5e0dc;
  color: #7f766a;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: pointer;
}

.cancel-btn:hover {
  color: var(--kz-obsidian, #121110);
  border-color: var(--kz-obsidian, #121110);
}

.submit-btn {
  height: 2.65rem;
  padding: 0 1.5rem;
  background-color: var(--kz-gold, #c5a880);
  color: #ffffff;
  border: none;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.submit-btn:hover:not(:disabled) {
  background-color: #b59870;
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
