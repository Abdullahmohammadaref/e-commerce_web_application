<!--
  @component MockPaymentPanel
  @description Deterministic local development & offline test payment panel shown only when
  PAYMENT_PROVIDER=mock is active on the server, exercising the real callback verification pipeline.
-->

<script setup lang="ts">
import { useLocaleStore } from '@/stores/locale'

const props = defineProps<{
  orderNumber: string
  amountSar: number
  busy?: boolean
}>()

const emit = defineEmits<{
  (e: 'simulate-paid', transactionId: string): void
  (e: 'simulate-failed', transactionId: string): void
}>()

const localeStore = useLocaleStore()
</script>

<template>
  <div class="mock-pay-panel">
    <div class="mock-head">
      <strong>{{ localeStore.dict.checkout.mockPayTitle }}</strong>
      <span class="mono">{{ props.orderNumber }} • {{ props.amountSar.toFixed(2) }} ⃁</span>
    </div>
    <p class="mock-desc">{{ localeStore.dict.checkout.mockPayDesc }}</p>

    <div class="mock-actions">
      <button
        type="button"
        class="btn-paid"
        :disabled="busy"
        @click="emit('simulate-paid', `mock_paid_${props.orderNumber}`)"
      >
        {{ localeStore.dict.checkout.mockSimulatePaid }}
      </button>
      <button
        type="button"
        class="btn-declined"
        :disabled="busy"
        @click="emit('simulate-failed', `mock_failed_${props.orderNumber}`)"
      >
        {{ localeStore.dict.checkout.mockSimulateDeclined }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.mock-pay-panel {
  padding: 1.15rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 2px solid var(--kz-gold, #c5a059);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.mock-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.92rem;
  color: var(--kz-obsidian, #0a0a0a);
}

.mock-desc {
  margin: 0;
  font-size: 0.82rem;
  color: var(--kz-text-secondary, #555555);
}

.mock-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.btn-paid {
  padding: 0.7rem 1.15rem;
  background: #166534;
  color: #ffffff;
  border: 1px solid #166534;
  border-radius: 0px !important;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-declined {
  padding: 0.7rem 1.15rem;
  background: #ffffff;
  color: #991b1b;
  border: 1px solid #991b1b;
  border-radius: 0px !important;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}
</style>
