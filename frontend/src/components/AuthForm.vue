<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'

const props = defineProps({
  action: {
    type: String,
    default: 'login',
  },
})

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()

const activeTab = ref(props.action === 'register' ? 'register' : 'login')

watch(
  () => props.action,
  (newAction) => {
    activeTab.value = newAction === 'register' ? 'register' : 'login'
  },
)

const name = ref('')
const email = ref('')
const password = ref('')
const phone = ref('')
const showPassword = ref(false)
const errorMessage = ref('')
const isLoading = ref(false)

// Password complexity metrics
const hasMinLength = computed(() => password.value.length >= 8)
const hasUpper = computed(() => /[A-Z]/.test(password.value))
const hasLower = computed(() => /[a-z]/.test(password.value))
const hasDigit = computed(() => /[0-9]/.test(password.value))
const hasSymbol = computed(() => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password.value))

const strengthTier = computed(() => {
  if (!password.value) return 0
  let score = 0
  if (hasMinLength.value) score++
  if (hasUpper.value && hasLower.value) score++
  if (hasDigit.value) score++
  if (hasSymbol.value) score++
  return score
})

const strengthLabel = computed(() => {
  const d = localeStore.dict.auth
  switch (strengthTier.value) {
    case 1:
      return d.strengthWeak
    case 2:
      return d.strengthMedium
    case 3:
      return d.strengthStrong
    case 4:
      return d.strengthVeryStrong
    default:
      return ''
  }
})

const isPasswordValid = computed(() => {
  return hasMinLength.value && hasUpper.value && hasLower.value && hasDigit.value && hasSymbol.value
})

const switchTab = (tab) => {
  activeTab.value = tab
  errorMessage.value = null
}

const handleSubmit = async () => {
  errorMessage.value = null
  isLoading.value = true

  try {
    if (activeTab.value === 'register') {
      if (!isPasswordValid.value) {
        throw new Error(
          localeStore.isRtl
            ? 'يرجى استيفاء كافة شروط كلمة المرور (حروف كبيرة، أرقام، ورموز خاصة)'
            : 'Password must satisfy all complexity criteria',
        )
      }
      await authStore.register({
        name: name.value.trim(),
        email: email.value.trim(),
        password: password.value,
        phone: phone.value.trim() || undefined,
      })
    } else {
      await authStore.login({
        email: email.value.trim(),
        password: password.value,
      })
    }

    const redirectParam = route.query.redirect
    const redirectPath = Array.isArray(redirectParam) ? redirectParam[0] : redirectParam || '/'
    await router.push(redirectPath || '/')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Authentication failed'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="auth-page-root" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="auth-split-layout">
      <!-- LEFT EDITORIAL SHOWCASE (Desktop) -->
      <section class="auth-showcase-panel">
        <div class="showcase-backdrop-image"></div>
        <div class="showcase-gradient-overlay"></div>
        <div class="showcase-content">
          <div class="showcase-brand-tag">
            <span class="gold-pill-dot"></span>
            <span>KARIZMA MIDDLE EAST</span>
          </div>
          <h1 class="showcase-title">
            {{
              localeStore.isRtl
                ? 'إضاءة دقيقة للمساحات الهندسية والمنازل الحديثة.'
                : 'Precision Light for Distinctive Spaces.'
            }}
          </h1>
          <p class="showcase-subtitle">
            {{
              localeStore.isRtl
                ? 'تصفح تشكيلة الإنارة المعمارية، وتتبع طلبات التوصيل السريع وضمان ZATCA المعتمد في المملكة.'
                : 'Access saved fixtures, track express delivery across KSA, and manage verified ZATCA tax invoices.'
            }}
          </p>
        </div>
      </section>

      <!-- RIGHT FORM CONTAINER -->
      <section class="auth-form-panel">
        <div class="auth-form-card">
          <!-- Top Return Link -->
          <div class="form-top-bar">
            <RouterLink to="/" class="back-to-store-link">
              <span class="back-arrow">{{ localeStore.isRtl ? '→' : '←' }}</span>
              <span>{{ localeStore.dict.auth.returnToStore }}</span>
            </RouterLink>
          </div>

          <!-- Header Titles -->
          <div class="form-header">
            <h2 class="form-title">{{ localeStore.dict.auth.welcomeTitle }}</h2>
            <p class="form-subtitle">{{ localeStore.dict.auth.welcomeSubtitle }}</p>
          </div>

          <!-- Segmented Tab Switcher -->
          <div class="segmented-tabs" role="tablist">
            <button
              type="button"
              class="tab-btn"
              :class="{ 'is-active': activeTab === 'login' }"
              role="tab"
              :aria-selected="activeTab === 'login'"
              @click="switchTab('login')"
            >
              {{ localeStore.dict.auth.signInTab }}
            </button>
            <button
              type="button"
              class="tab-btn"
              :class="{ 'is-active': activeTab === 'register' }"
              role="tab"
              :aria-selected="activeTab === 'register'"
              @click="switchTab('register')"
            >
              {{ localeStore.dict.auth.createAccountTab }}
            </button>
          </div>

          <!-- Error Alert Banner -->
          <div v-if="errorMessage" class="error-banner" role="alert">
            <svg
              class="error-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{{ errorMessage }}</span>
          </div>

          <!-- Form Fields -->
          <form class="auth-form" @submit.prevent="handleSubmit">
            <!-- Full Name (Register Only) -->
            <div v-if="activeTab === 'register'" class="form-group">
              <label for="auth-name" class="form-label">
                {{ localeStore.dict.auth.nameLabel }} *
              </label>
              <input
                id="auth-name"
                v-model="name"
                type="text"
                class="form-input"
                :placeholder="localeStore.dict.auth.namePlaceholder"
                required
                autocomplete="name"
              />
            </div>

            <!-- Email Address -->
            <div class="form-group">
              <label for="auth-email" class="form-label">
                {{ localeStore.dict.auth.emailLabel }} *
              </label>
              <input
                id="auth-email"
                v-model="email"
                type="email"
                class="form-input"
                :placeholder="localeStore.dict.auth.emailPlaceholder"
                required
                autocomplete="email"
              />
            </div>

            <!-- Phone Number (Register Optional) -->
            <div v-if="activeTab === 'register'" class="form-group">
              <label for="auth-phone" class="form-label">
                {{ localeStore.dict.auth.phoneLabel }}
              </label>
              <div class="phone-input-wrapper">
                <span class="phone-prefix">+966</span>
                <input
                  id="auth-phone"
                  v-model="phone"
                  type="tel"
                  class="form-input phone-field"
                  placeholder="5XXXXXXXX"
                  autocomplete="tel"
                />
              </div>
            </div>

            <!-- Password -->
            <div class="form-group">
              <div class="password-label-row">
                <label for="auth-password" class="form-label">
                  {{ localeStore.dict.auth.passwordLabel }} *
                </label>
              </div>
              <div class="password-input-wrapper">
                <input
                  id="auth-password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  class="form-input password-field"
                  :placeholder="localeStore.dict.auth.passwordPlaceholder"
                  required
                  autocomplete="current-password"
                />
                <button
                  type="button"
                  class="password-visibility-btn"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  @click="showPassword = !showPassword"
                >
                  <svg
                    v-if="!showPassword"
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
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
                    width="18"
                    height="18"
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

            <!-- Password Complexity Meter (Shown during registration or when entering password) -->
            <div
              v-if="activeTab === 'register' || password.length > 0"
              class="password-strength-box"
            >
              <div class="strength-header">
                <span class="strength-title">
                  {{ localeStore.dict.auth.strengthLabel }}:
                  <strong>{{ strengthLabel }}</strong>
                </span>
                <span class="strength-tier-count">Tier {{ strengthTier }} / 4</span>
              </div>

              <!-- 4 Sharp Segment Bars -->
              <div class="strength-bars-grid">
                <div class="strength-bar-segment" :class="{ 'is-filled': strengthTier >= 1 }"></div>
                <div class="strength-bar-segment" :class="{ 'is-filled': strengthTier >= 2 }"></div>
                <div class="strength-bar-segment" :class="{ 'is-filled': strengthTier >= 3 }"></div>
                <div class="strength-bar-segment" :class="{ 'is-filled': strengthTier >= 4 }"></div>
              </div>

              <!-- Checklist Requirements Grid -->
              <div class="strength-criteria-grid">
                <div class="criterion-item" :class="{ 'is-met': hasMinLength }">
                  <span class="criterion-bullet">{{ hasMinLength ? '✓' : '○' }}</span>
                  <span>{{ localeStore.dict.auth.reqMinLength }}</span>
                </div>
                <div class="criterion-item" :class="{ 'is-met': hasUpper && hasLower }">
                  <span class="criterion-bullet">{{ hasUpper && hasLower ? '✓' : '○' }}</span>
                  <span>{{ localeStore.dict.auth.reqUppercase }}</span>
                </div>
                <div class="criterion-item" :class="{ 'is-met': hasDigit }">
                  <span class="criterion-bullet">{{ hasDigit ? '✓' : '○' }}</span>
                  <span>{{ localeStore.dict.auth.reqNumber }}</span>
                </div>
                <div class="criterion-item" :class="{ 'is-met': hasSymbol }">
                  <span class="criterion-bullet">{{ hasSymbol ? '✓' : '○' }}</span>
                  <span>{{ localeStore.dict.auth.reqSymbol }}</span>
                </div>
              </div>
            </div>

            <!-- Submit Primary Button -->
            <button type="submit" class="auth-submit-btn" :disabled="isLoading">
              <span v-if="isLoading" class="spinner-icon">⏳</span>
              <span>
                {{
                  activeTab === 'login'
                    ? localeStore.dict.auth.signInButton
                    : localeStore.dict.auth.createAccountButton
                }}
              </span>
            </button>
          </form>

          <!-- Guest Checkout Bypass Link -->
          <div class="guest-bypass-strip">
            <RouterLink to="/categories" class="guest-bypass-link">
              {{ localeStore.dict.auth.continueAsGuest }}
            </RouterLink>
          </div>

          <!-- Discrete Staff Login Portal Link -->
          <div class="staff-portal-footer">
            <RouterLink to="/admin/login" class="staff-link">
              {{ localeStore.dict.auth.adminPortalTitle }} →
            </RouterLink>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Strict 90-Degree Geometric Edges & Obsidian-Gold Palette */
*,
*::before,
*::after {
  border-radius: 0px !important;
  box-sizing: border-box;
}

.auth-page-root {
  min-height: calc(100vh - 70px);
  background-color: var(--kz-canvas-white, #ffffff);
  color: var(--kz-obsidian, #121110);
  font-family:
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
}

.auth-split-layout {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 70px);
}

@media (min-width: 1024px) {
  .auth-split-layout {
    flex-direction: row;
  }
}

/* LEFT SHOWCASE PANEL */
.auth-showcase-panel {
  width: 100%;
  position: relative;
  background-color: var(--kz-obsidian, #121110);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 280px;
}

@media (min-width: 1024px) {
  .auth-showcase-panel {
    width: 50%;
    min-height: auto;
  }
}

.showcase-backdrop-image {
  position: absolute;
  inset: 0;
  background-image: url('https://lh3.googleusercontent.com/aida/AEtjO1XiaK0iu9sPdi7YIkZdjUCkp3gIfDEuuaBXe63AJwM7i5H1ohoYIOF4-6BJEn9QcRHPtYfOfx5Tb7fDrX2KTXU03B9PVJCquGC1iS2lX5Cp8D9HPM6IhR5-TE9obNsjGtWvb-bMKTueDu9uNlPfmcmEmM44t50qYSjoNH6-mpjMfrtezFG6kj1DbZsRlHyWG8DshcyRJOPo745FoUHzeSqq_OioJW9gaXggwDGG012hJgQdEgLzm2J-2ms');
  background-size: cover;
  background-position: center;
  opacity: 0.85;
}

.showcase-gradient-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(18, 17, 16, 0.95) 0%,
    rgba(18, 17, 16, 0.4) 60%,
    transparent 100%
  );
}

.showcase-content {
  position: relative;
  z-index: 10;
  padding: 2.5rem 2rem;
  color: #fcf9f8;
}

@media (min-width: 1024px) {
  .showcase-content {
    padding: 4rem 3.5rem;
  }
}

.showcase-brand-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.65rem;
  letter-spacing: 0.2em;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--kz-gold, #c5a880);
  margin-bottom: 1rem;
}

.gold-pill-dot {
  width: 6px;
  height: 6px;
  background-color: var(--kz-gold, #c5a880);
}

.showcase-title {
  font-size: 1.85rem;
  font-weight: 400;
  line-height: 1.25;
  color: #ffffff;
  margin-bottom: 1rem;
  font-family: 'Playfair Display', serif, sans-serif;
}

@media (min-width: 1024px) {
  .showcase-title {
    font-size: 2.5rem;
  }
}

.showcase-subtitle {
  font-size: 0.85rem;
  color: #dcd9d9;
  line-height: 1.6;
  max-width: 440px;
  font-weight: 300;
}

/* RIGHT FORM PANEL */
.auth-form-panel {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2.5rem 1.5rem;
  background-color: #ffffff;
}

@media (min-width: 1024px) {
  .auth-form-panel {
    width: 50%;
    padding: 4rem 3rem;
  }
}

.auth-form-card {
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-top-bar {
  display: flex;
  justify-content: flex-start;
}

.back-to-store-link {
  font-size: 0.75rem;
  color: #7f766a;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 500;
  transition: color 0.15s ease;
}

.back-to-store-link:hover {
  color: var(--kz-obsidian, #121110);
}

.form-header {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.form-title {
  font-size: 1.65rem;
  font-weight: 500;
  color: var(--kz-obsidian, #121110);
  font-family: 'Playfair Display', serif, sans-serif;
  letter-spacing: -0.01em;
  margin: 0;
}

.form-subtitle {
  font-size: 0.8rem;
  color: #7f766a;
  margin: 0;
  line-height: 1.5;
}

/* SEGMENTED TABS */
.segmented-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  padding: 3px;
}

.tab-btn {
  padding: 0.65rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  background: transparent;
  border: none;
  color: #7f766a;
  cursor: pointer;
  transition: all 0.15s ease;
  text-align: center;
}

.tab-btn.is-active {
  background-color: #ffffff;
  color: var(--kz-obsidian, #121110);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* ERROR BANNER */
.error-banner {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background-color: #ffdad6;
  color: #ba1a1a;
  border: 1px solid #ffb4ab;
  padding: 0.75rem 1rem;
  font-size: 0.8rem;
}

.error-icon {
  flex-shrink: 0;
}

/* FORM FIELDS */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--kz-obsidian, #121110);
}

.form-input {
  width: 100%;
  height: 2.75rem;
  padding: 0 0.85rem;
  font-size: 0.82rem;
  color: var(--kz-obsidian, #121110);
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  outline: none;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.form-input:focus {
  background-color: #ffffff;
  border-color: var(--kz-gold, #c5a880);
}

.form-input::placeholder {
  color: rgba(127, 118, 106, 0.6);
}

.phone-input-wrapper {
  display: flex;
  border: 1px solid #e5e0dc;
  background-color: #f6f3f2;
}

.phone-prefix {
  display: flex;
  align-items: center;
  padding: 0 0.75rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--kz-obsidian, #121110);
  background-color: #ebe7e4;
  border-inline-end: 1px solid #e5e0dc;
  user-select: none;
}

.phone-field {
  border: none !important;
}

.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-field {
  padding-inline-end: 2.5rem;
}

.password-visibility-btn {
  position: absolute;
  inset-inline-end: 0.5rem;
  background: transparent;
  border: none;
  color: #7f766a;
  cursor: pointer;
  padding: 0.4rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.password-visibility-btn:hover {
  color: var(--kz-obsidian, #121110);
}

/* PASSWORD STRENGTH BOX */
.password-strength-box {
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.strength-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
}

.strength-title {
  color: #5e5852;
}

.strength-title strong {
  color: var(--kz-obsidian, #121110);
}

.strength-tier-count {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--kz-gold, #c5a880);
  font-family: monospace;
}

.strength-bars-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.35rem;
  height: 5px;
}

.strength-bar-segment {
  background-color: #e5e0dc;
  height: 100%;
  transition: background-color 0.2s ease;
}

.strength-bar-segment.is-filled {
  background-color: var(--kz-gold, #c5a880);
}

.strength-criteria-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.35rem 0.5rem;
  padding-top: 0.2rem;
}

.criterion-item {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.7rem;
  color: #7f766a;
  transition: color 0.15s ease;
}

.criterion-item.is-met {
  color: #2e7d32;
  font-weight: 600;
}

.criterion-bullet {
  font-family: monospace;
  font-weight: 700;
}

/* SUBMIT BUTTON */
.auth-submit-btn {
  height: 3rem;
  background-color: var(--kz-obsidian, #121110);
  color: #ffffff;
  border: 1px solid var(--kz-obsidian, #121110);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.15s ease;
  margin-top: 0.5rem;
}

.auth-submit-btn:hover:not(:disabled) {
  background-color: var(--kz-gold, #c5a880);
  border-color: var(--kz-gold, #c5a880);
  color: #ffffff;
}

.auth-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* GUEST BYPASS */
.guest-bypass-strip {
  text-align: center;
  padding-top: 0.5rem;
}

.guest-bypass-link {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--kz-gold, #c5a880);
  text-decoration: none;
  transition: text-decoration 0.15s ease;
}

.guest-bypass-link:hover {
  text-decoration: underline;
}

/* STAFF PORTAL FOOTER */
.staff-portal-footer {
  border-top: 1px solid #e5e0dc;
  padding-top: 1rem;
  text-align: center;
}

.staff-link {
  font-size: 0.7rem;
  color: #7f766a;
  text-decoration: none;
  font-weight: 500;
}

.staff-link:hover {
  color: var(--kz-obsidian, #121110);
  text-decoration: underline;
}
</style>
