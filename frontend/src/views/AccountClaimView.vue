<!--
  @view AccountClaimView
  @description Sets the password of a passwordless guest-checkout account from the emailed single-use claim
  link (/account/claim?token=…) and signs the shopper in. Invalid or used links offer a generic resend.
-->

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'

const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()
const t = localeStore.t

const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const done = ref(false)
const busy = ref(false)
const linkInvalid = ref(false)

const resendEmail = ref('')
const resendMessage = ref('')
const resending = ref(false)

async function submit(): Promise<void> {
  error.value = ''
  if (password.value !== confirmPassword.value) {
    error.value = t('claim.passwordMismatch')
    return
  }
  busy.value = true
  try {
    await authStore.claimAccount(token.value, password.value)
    done.value = true
  } catch (err) {
    if ((err as { code?: string }).code === 'CLAIM_TOKEN_INVALID') {
      linkInvalid.value = true
      error.value = t('claim.invalidLink')
    } else {
      error.value = err instanceof Error ? err.message : t('checkout.errorGeneric')
    }
  } finally {
    busy.value = false
  }
}

async function resend(): Promise<void> {
  resending.value = true
  try {
    await authStore.resendClaim(resendEmail.value.trim())
    resendMessage.value = t('claim.resendSent')
  } catch {
    resendMessage.value = t('checkout.errorGeneric')
  } finally {
    resending.value = false
  }
}
</script>

<template>
  <section class="claim-page">
    <div class="claim-card">
      <h1 class="claim-title">{{ t('claim.title') }}</h1>

      <template v-if="done">
        <p class="notice ok">{{ t('claim.success') }}</p>
        <RouterLink to="/purchases" class="btn-primary">{{ t('claim.goToOrders') }}</RouterLink>
      </template>

      <template v-else>
        <p v-if="!token" class="notice">{{ t('claim.missingToken') }}</p>
        <template v-else-if="!linkInvalid">
          <p class="muted">{{ t('claim.subtitle') }}</p>
          <form class="claim-form" @submit.prevent="submit">
            <label class="field">
              <span>{{ t('claim.password') }}</span>
              <input v-model="password" type="password" autocomplete="new-password" required />
            </label>
            <label class="field">
              <span>{{ t('claim.confirmPassword') }}</span>
              <input
                v-model="confirmPassword"
                type="password"
                autocomplete="new-password"
                required
              />
            </label>
            <p class="muted small">{{ t('claim.passwordRules') }}</p>
            <p v-if="error" class="error">{{ error }}</p>
            <button type="submit" class="btn-primary" :disabled="busy">
              {{ t('claim.submit') }}
            </button>
          </form>
        </template>

        <div v-if="!token || linkInvalid" class="resend">
          <p v-if="linkInvalid" class="error">{{ t('claim.invalidLink') }}</p>
          <h2 class="resend-title">{{ t('claim.resendTitle') }}</h2>
          <form class="resend-form" @submit.prevent="resend">
            <input
              v-model="resendEmail"
              type="email"
              dir="ltr"
              required
              :placeholder="t('checkout.email')"
            />
            <button type="submit" class="btn-secondary" :disabled="resending">
              {{ t('claim.resendButton') }}
            </button>
          </form>
          <p v-if="resendMessage" class="muted">{{ resendMessage }}</p>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.claim-page {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
}

.claim-card {
  width: 100%;
  max-width: 440px;
  padding: 2rem;
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.claim-title {
  font-family: var(--kz-font-serif);
  font-size: 1.5rem;
}

.muted {
  font-size: 0.88rem;
  color: var(--kz-text-secondary);
}

.small {
  font-size: 0.75rem;
}

.claim-form,
.resend {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.82rem;
  font-weight: 600;
}

.field input,
.resend-form input {
  padding: 0.75rem;
  border: 1px solid var(--kz-border);
  font-size: 0.95rem;
  width: 100%;
}

.resend-title {
  font-size: 1rem;
  font-weight: 700;
}

.resend-form {
  display: flex;
  gap: 0.5rem;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  justify-content: center;
  padding: 0.8rem 1.2rem;
  font-weight: 600;
  font-size: 0.9rem;
  border: 1px solid var(--kz-obsidian);
}

.btn-primary {
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.btn-primary:disabled,
.btn-secondary:disabled {
  opacity: 0.5;
}

.btn-secondary {
  background: var(--kz-surface-white);
  color: var(--kz-obsidian);
  white-space: nowrap;
}

.error {
  color: #c62828;
  font-size: 0.85rem;
}

.notice {
  padding: 0.85rem 1rem;
  background: var(--kz-surface-stone);
  border-inline-start: 3px solid var(--kz-gold);
  font-size: 0.88rem;
}

.notice.ok {
  border-inline-start-color: #2e7d32;
}
</style>
