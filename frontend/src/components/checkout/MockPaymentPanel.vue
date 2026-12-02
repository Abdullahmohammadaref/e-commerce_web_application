<!--
  @component MockPaymentPanel
  @description Development-only stand-in for the payment gateway (CARD_PAYMENT_PROVIDER=mock): Approve /
  Decline buttons that complete the mock payment and continue to the same callback page as Moyasar.
-->

<script setup lang="ts">
import { ref } from 'vue'
import { useLocaleStore } from '@/stores/locale'
import type { MockClientConfig } from '@/types/order'

const props = defineProps<{
  config: MockClientConfig
}>()

const emit = defineEmits<{
  (event: 'complete', outcome: 'approve' | 'decline'): void
}>()

const localeStore = useLocaleStore()
const t = localeStore.t
const busy = ref(false)

function choose(outcome: 'approve' | 'decline'): void {
  if (busy.value) return
  busy.value = true
  emit('complete', outcome)
}
</script>

<template>
  <section class="mock-panel" data-testid="mock-payment-panel">
    <p class="mock-eyebrow mono">MOCK · {{ (props.config.amountHalalas / 100).toFixed(2) }} SAR</p>
    <h3 class="mock-title">{{ t('checkout.mockPanelTitle') }}</h3>
    <p class="mock-desc">{{ t('checkout.mockPanelDesc') }}</p>
    <div class="mock-actions">
      <button type="button" class="btn-approve" :disabled="busy" @click="choose('approve')">
        {{ t('checkout.approve') }}
      </button>
      <button type="button" class="btn-decline" :disabled="busy" @click="choose('decline')">
        {{ t('checkout.decline') }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.mock-panel {
  border: 1px dashed var(--kz-text-muted);
  background: var(--kz-surface-stone);
  padding: 1.25rem;
}

.mock-eyebrow {
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: var(--kz-text-muted);
}

.mono {
  font-family: var(--kz-font-mono);
}

.mock-title {
  font-size: 1rem;
  font-weight: 700;
  margin-top: 0.35rem;
}

.mock-desc {
  font-size: 0.82rem;
  color: var(--kz-text-secondary);
  margin-top: 0.35rem;
}

.mock-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}

.btn-approve,
.btn-decline {
  padding: 0.8rem 1.2rem;
  font-weight: 600;
  font-size: 0.9rem;
  border: 1px solid var(--kz-obsidian);
}

.btn-approve {
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.btn-decline {
  background: var(--kz-surface-white);
  color: var(--kz-obsidian);
}

.btn-approve:disabled,
.btn-decline:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
