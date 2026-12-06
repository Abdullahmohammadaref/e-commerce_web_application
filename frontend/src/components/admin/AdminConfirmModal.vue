<!--
  @component AdminConfirmModal
  @description Sharp 0px confirmation dialog used across admin order operations
  replacing browser native confirm() / alert() dialogs.
-->

<script setup lang="ts">
import { useLocaleStore } from '@/stores/locale'

defineProps<{
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  busy?: boolean
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'confirm'): void
}>()

const localeStore = useLocaleStore()
</script>

<template>
  <div v-if="open" class="modal-backdrop" @click.self="!busy && emit('cancel')">
    <div class="modal-card" role="dialog" aria-modal="true">
      <div class="modal-head">
        <h3>{{ title }}</h3>
        <button type="button" class="close-x" :disabled="busy" @click="emit('cancel')">✕</button>
      </div>
      <div class="modal-body">
        <p>{{ message }}</p>
        <slot />
      </div>
      <div class="modal-foot">
        <button type="button" class="btn-outline" :disabled="busy" @click="emit('cancel')">
          {{ localeStore.dict.adminOrders.confirmCancelBtn }}
        </button>
        <button
          type="button"
          class="btn-confirm"
          :class="{ 'is-danger': danger }"
          :disabled="busy"
          @click="emit('confirm')"
        >
          {{ busy ? '...' : confirmLabel || localeStore.dict.adminOrders.confirmProceedBtn }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 10, 0.55);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-card {
  width: 100%;
  max-width: 460px;
  background: #ffffff;
  border: 1px solid #0a0a0a;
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
  font-size: 1rem;
}

.close-x {
  background: none;
  border: none;
  font-size: 1rem;
  cursor: pointer;
}

.modal-body {
  padding: 1.25rem;
  font-size: 0.9rem;
  color: #333333;
}

.modal-body p {
  margin: 0 0 0.75rem;
}

.modal-foot {
  padding: 1rem 1.25rem;
  border-top: 1px solid #e5e2dc;
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
}

.btn-outline,
.btn-confirm {
  padding: 0.6rem 1.1rem;
  border-radius: 0px !important;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-outline {
  background: #ffffff;
  border: 1px solid #e5e2dc;
  color: #0a0a0a;
}

.btn-confirm {
  background: #0a0a0a;
  border: 1px solid #0a0a0a;
  color: #ffffff;
}

.btn-confirm.is-danger {
  background: #991b1b;
  border-color: #991b1b;
}
</style>
