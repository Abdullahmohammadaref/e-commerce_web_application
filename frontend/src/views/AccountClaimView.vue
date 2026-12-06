<!--
  @view AccountClaimView
  @description Single-use guest account password setup screen (/account/claim?token=...) validating
  complexity requirements and signing the customer into their active account upon completion.
-->

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'

const route = useRoute()
const localeStore = useLocaleStore()
const authStore = useAuthStore()

const password = ref('')
const submitting = ref(false)
const done = ref(false)
const errorMsg = ref('')

const token = computed(() => String(route.query.token || '').trim())

async function handleClaim() {
  if (!token.value) return
  errorMsg.value = ''
  submitting.value = true
  try {
    await authStore.claimAccount(token.value, password.value)
    done.value = true
  } catch (err) {
    errorMsg.value =
      err instanceof Error ? err.message : localeStore.dict.orders.accountClaimInvalidToken
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="claim-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="claim-card">
      <h1>{{ localeStore.dict.orders.accountClaimTitle }}</h1>
      <p class="sub">{{ localeStore.dict.orders.accountClaimSubtitle }}</p>

      <div v-if="!token" class="err-box">
        {{ localeStore.dict.orders.accountClaimInvalidToken }}
      </div>

      <div v-else-if="done" class="done-box">
        <p>✓ {{ localeStore.dict.orders.claimDoneMsg }}</p>
        <div class="links">
          <RouterLink to="/purchases" class="btn-obsidian">
            {{ localeStore.dict.orders.myOrdersHeading }}
          </RouterLink>
          <RouterLink to="/catalog" class="btn-outline">
            {{ localeStore.dict.cart.exploreCatalogue }}
          </RouterLink>
        </div>
      </div>

      <form v-else class="claim-form" @submit.prevent="handleClaim">
        <label class="f-label">{{ localeStore.dict.orders.claimPasswordLabel }}</label>
        <input
          v-model="password"
          type="password"
          required
          minlength="8"
          class="f-input"
          :placeholder="localeStore.dict.orders.claimPasswordPlaceholder"
        />
        <p v-if="errorMsg" class="err-box">{{ errorMsg }}</p>
        <button type="submit" class="btn-obsidian" :disabled="submitting">
          {{ submitting ? '...' : localeStore.dict.orders.claimSubmitBtn }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.claim-page {
  min-height: 85vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: var(--kz-canvas-bg, #faf9f6);
}

.claim-card {
  max-width: 460px;
  width: 100%;
  background: #ffffff;
  border: 1px solid var(--kz-border, #e5e2dc);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.claim-card h1 {
  margin: 0;
  font-size: 1.3rem;
}

.sub {
  margin: 0;
  font-size: 0.88rem;
  color: var(--kz-text-secondary, #555555);
}

.claim-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.f-label {
  font-size: 0.82rem;
  font-weight: 600;
}

.f-input {
  padding: 0.7rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
}

.btn-obsidian {
  display: inline-flex;
  justify-content: center;
  padding: 0.85rem 1.2rem;
  background: #0a0a0a;
  color: #ffffff;
  border: 1px solid #0a0a0a;
  border-radius: 0px !important;
  text-decoration: none;
  font-weight: 700;
  cursor: pointer;
}

.btn-outline {
  display: inline-flex;
  justify-content: center;
  padding: 0.85rem 1.2rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  color: #0a0a0a;
  text-decoration: none;
  font-weight: 600;
}

.done-box {
  padding: 1rem;
  background: #f0fdf4;
  border: 1px solid #86efac;
  color: #166534;
}

.links {
  display: flex;
  gap: 0.65rem;
  margin-top: 0.75rem;
  flex-wrap: wrap;
}

.err-box {
  margin: 0;
  padding: 0.65rem;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  font-size: 0.84rem;
}
</style>
