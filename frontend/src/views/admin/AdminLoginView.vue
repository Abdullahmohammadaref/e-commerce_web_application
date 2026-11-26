<!--
  @view AdminLoginView.vue
  @description Dedicated administrative and staff login portal with 90-degree obsidian aesthetics,
  enforcing role validation for employees, managers, and system administrators.
-->
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMessage = ref('')
const isLoading = ref(false)

const handleAdminLogin = async () => {
  errorMessage.value = null
  isLoading.value = true

  try {
    const user = await authStore.adminLogin({
      email: email.value.trim(),
      password: password.value,
    })

    if (!['employee', 'manager', 'admin'].includes(user.role)) {
      throw new Error(
        localeStore.isRtl
          ? 'عفواً، الوصول مقصور على حسابات الإدارة والموظفين فقط'
          : 'Access restricted to staff accounts',
      )
    }

    const redirectParam = route.query.redirect
    const redirectPath = Array.isArray(redirectParam) ? redirectParam[0] : redirectParam || '/admin'
    await router.push(redirectPath || '/admin')
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Administrative authentication failed'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="admin-login-canvas" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <!-- Obsidian Radial Background -->
    <div class="canvas-bg-mesh">
      <div class="radial-gold-glow"></div>
      <div class="grid-line-overlay"></div>
    </div>

    <!-- Central Credentials Container -->
    <main class="admin-login-container">
      <!-- Brand Header -->
      <header class="admin-header">
        <div class="logo-wrapper">
          <img
            src="@/assets/images/karizma_logo.svg"
            alt="Karizma Middle East"
            class="admin-logo-img"
          />
        </div>
        <h1 class="admin-title">
          {{ localeStore.dict.auth.adminPortalNotice }}
        </h1>
      </header>

      <!-- Credentials Card -->
      <div class="admin-card">
        <div class="gold-top-accent"></div>

        <!-- Error Alert -->
        <div v-if="errorMessage" class="admin-error-banner" role="alert">
          <svg
            class="admin-error-icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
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

        <!-- Staff Login Form -->
        <form class="admin-form" @submit.prevent="handleAdminLogin">
          <!-- Email Field -->
          <div class="admin-form-group">
            <div class="admin-label-row">
              <label for="admin-email" class="admin-label">
                {{ localeStore.isRtl ? 'البريد الإلكتروني' : 'EMAIL' }}
              </label>
            </div>
            <div class="admin-input-wrapper">
              <input
                id="admin-email"
                v-model="email"
                type="email"
                class="admin-input"
                placeholder="staff@karizma.sa"
                required
                autocomplete="email"
              />
            </div>
          </div>

          <!-- Security Password -->
          <div class="admin-form-group">
            <div class="admin-label-row">
              <label for="admin-password" class="admin-label">
                {{ localeStore.dict.auth.adminPasswordLabel }}
              </label>
            </div>
            <div class="admin-input-wrapper">
              <input
                id="admin-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="admin-input password-input"
                placeholder="••••••••••••"
                required
                autocomplete="current-password"
              />
              <button
                type="button"
                class="admin-pwd-toggle"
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

          <!-- Submit Button -->
          <button type="submit" class="admin-submit-btn" :disabled="isLoading">
            <span v-if="isLoading">⏳</span>
            <span>{{ localeStore.dict.auth.adminLoginButton }}</span>
          </button>
        </form>
      </div>

      <!-- Compliance Notice & Storefront Return -->
      <footer class="admin-footer">
        <p class="compliance-text">
          {{
            localeStore.isRtl
              ? 'كاريزما الشرق الأوسط • لوحة إدارة المتجر'
              : 'Karizma Middle East • Store Management Console'
          }}
        </p>
        <RouterLink to="/" class="return-store-link">
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="square"
            aria-hidden="true"
          >
            <path v-if="localeStore.isRtl" d="M5 12h14M12 5l7 7-7 7" />
            <path v-else d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span>{{ localeStore.dict.auth.returnToStore }}</span>
        </RouterLink>
      </footer>
    </main>
  </div>
</template>

<style scoped>
*,
*::before,
*::after {
  border-radius: 0px !important;
  box-sizing: border-box;
}

.admin-login-canvas {
  min-height: 100vh;
  position: relative;
  background-color: #121110;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.5rem;
  font-family:
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
  overflow-x: hidden;
}

/* Background Gradients & Mesh */
.canvas-bg-mesh {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.radial-gold-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse 80% 60% at 50% 15%,
    rgba(197, 168, 128, 0.12),
    transparent 70%
  );
}

.grid-line-overlay {
  position: absolute;
  inset: 0;
  opacity: 0.04;
  background-image:
    linear-gradient(to right, #c5a880 1px, transparent 1px),
    linear-gradient(to bottom, #c5a880 1px, transparent 1px);
  background-size: 40px 40px;
}

/* Central Container */
.admin-login-container {
  position: relative;
  z-index: 10;
  width: 100%;
  max-w: 480px;
  max-width: 500px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

/* Header */
.admin-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logo-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.25rem;
}

.admin-logo-img {
  height: 48px;
  width: auto;
  object-fit: contain;
  filter: drop-shadow(0 2px 10px rgba(197, 168, 128, 0.25));
}

.admin-title {
  font-size: 1.65rem;
  font-weight: 500;
  color: #ffffff;
  font-family:
    'Inter',
    system-ui,
    -apple-system,
    sans-serif;
  letter-spacing: -0.02em;
  margin: 0 0 0.5rem 0;
}

/* Card */
.admin-card {
  width: 100%;
  background-color: #ffffff;
  color: var(--kz-obsidian, #121110);
  border: 1px solid #e5e0dc;
  padding: 2.25rem 2rem;
  position: relative;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
}

.gold-top-accent {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background-color: var(--kz-gold, #c5a880);
}

/* Security Protocol Banner */
.security-protocol-banner {
  border: 1px solid #e5e0dc;
  background-color: #f9f9f8;
  padding: 0.45rem 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.protocol-left {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #7f766a;
}

.protocol-text {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  font-family: monospace;
}

.secure-node-tag {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--kz-gold, #c5a880);
  font-family: monospace;
}

/* Admin Error Banner */
.admin-error-banner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: #ffdad6;
  color: #ba1a1a;
  border: 1px solid #ffb4ab;
  padding: 0.65rem 0.85rem;
  font-size: 0.78rem;
  margin-bottom: 1.25rem;
}

.admin-error-icon {
  flex-shrink: 0;
}

/* Form */
.admin-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.admin-form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.admin-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.admin-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--kz-obsidian, #121110);
}

.sso-chip {
  font-size: 0.6rem;
  font-family: monospace;
  text-transform: uppercase;
  background-color: #f0edec;
  color: #7f766a;
  padding: 2px 6px;
}

.admin-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background-color: #f9f9f8;
  border: 1px solid #e5e0dc;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.admin-input-wrapper:focus-within {
  border-color: var(--kz-gold, #c5a880);
  background-color: #ffffff;
}

.admin-input {
  width: 100%;
  height: 2.85rem;
  padding: 0 0.85rem;
  background: transparent;
  border: none;
  font-size: 0.82rem;
  color: var(--kz-obsidian, #121110);
  outline: none;
  font-family: monospace;
}

.admin-input.password-input {
  padding-inline-end: 2.5rem;
  letter-spacing: 0.15em;
}

.admin-pwd-toggle {
  position: absolute;
  inset-inline-end: 0.5rem;
  background: transparent;
  border: none;
  color: #7f766a;
  cursor: pointer;
  padding: 0.4rem;
}

.admin-pwd-toggle:hover {
  color: var(--kz-obsidian, #121110);
}

/* Submit Button */
.admin-submit-btn {
  height: 3.25rem;
  background-color: var(--kz-gold, #c5a880);
  color: #121110;
  border: none;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.15s ease;
  margin-top: 0.5rem;
}

.admin-submit-btn:hover:not(:disabled) {
  background-color: #b59870;
}

.admin-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Footer */
.admin-footer {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.compliance-text {
  font-size: 0.65rem;
  color: #6b645d;
  margin: 0;
}

.return-store-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  color: var(--kz-gold, #c5a880);
  text-decoration: none;
}

.return-store-link:hover {
  text-decoration: underline;
}
</style>
