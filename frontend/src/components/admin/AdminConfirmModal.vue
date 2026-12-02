<!--
  @component AdminConfirmModal
  @description Centered 90-degree geometric confirmation dialog mounted inside AdminLayout,
  replacing native browser confirm() popups across all Admin views.
-->

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useConfirmStore } from '@/stores/confirmStore'
import { useLocaleStore } from '@/stores/locale'

const confirmStore = useConfirmStore()
const localeStore = useLocaleStore()

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && confirmStore.isOpen) {
    confirmStore.resolveConfirm(false)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="kz-confirm-fade">
      <div
        v-if="confirmStore.isOpen"
        class="confirm-backdrop"
        :dir="localeStore.isRtl ? 'rtl' : 'ltr'"
        @click.self="confirmStore.resolveConfirm(false)"
      >
        <div
          class="confirm-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kz-confirm-title"
        >
          <div class="confirm-header">
            <div class="confirm-title-wrap">
              <span
                class="material-symbols-outlined confirm-icon"
                :class="confirmStore.tone === 'danger' ? 'is-danger' : 'is-primary'"
                aria-hidden="true"
              >
                {{ confirmStore.tone === 'danger' ? 'delete_forever' : 'help' }}
              </span>
              <h2 id="kz-confirm-title" class="confirm-title">{{ confirmStore.title }}</h2>
            </div>
            <button
              type="button"
              class="confirm-close"
              :aria-label="localeStore.currentLocale === 'ar' ? 'إغلاق' : 'Close'"
              @click="confirmStore.resolveConfirm(false)"
            >
              ✕
            </button>
          </div>

          <div class="confirm-body">
            <p class="confirm-message">{{ confirmStore.message }}</p>
          </div>

          <div class="confirm-footer">
            <button
              type="button"
              class="confirm-btn-cancel"
              @click="confirmStore.resolveConfirm(false)"
            >
              {{
                confirmStore.cancelLabel ||
                (localeStore.currentLocale === 'ar' ? 'إلغاء' : 'Cancel')
              }}
            </button>
            <button
              type="button"
              class="confirm-btn-action"
              :class="confirmStore.tone === 'danger' ? 'is-danger' : 'is-primary'"
              @click="confirmStore.resolveConfirm(true)"
            >
              {{
                confirmStore.confirmLabel ||
                (confirmStore.tone === 'danger'
                  ? localeStore.currentLocale === 'ar'
                    ? 'حذف'
                    : 'Delete'
                  : localeStore.currentLocale === 'ar'
                    ? 'تأكيد'
                    : 'Confirm')
              }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.confirm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(18, 17, 16, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.confirm-dialog {
  width: 100%;
  max-width: 440px;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121110);
  border: 1px solid var(--kz-obsidian, #121110);
  border-radius: 0px !important;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
}

.confirm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
}

.confirm-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.confirm-icon {
  font-size: 20px;
}

.confirm-icon.is-danger {
  color: #b91c1c;
}

.confirm-icon.is-primary {
  color: var(--kz-gold-hover, #b8986d);
}

.confirm-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--kz-text-primary, #121110);
}

.confirm-close {
  background: transparent;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--kz-text-secondary, #5c554e);
  cursor: pointer;
}

.confirm-close:hover {
  border-color: var(--kz-obsidian, #121110);
  color: var(--kz-obsidian, #121110);
}

.confirm-body {
  padding: 20px;
}

.confirm-message {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--kz-text-secondary, #5c554e);
}

.confirm-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 20px;
  background: var(--kz-surface-stone, #f5f2ed);
  border-top: 1px solid var(--kz-border, #e5e0dc);
}

.confirm-btn-cancel,
.confirm-btn-action {
  padding: 9px 18px;
  font-size: 12.5px;
  font-weight: 700;
  border-radius: 0px !important;
  cursor: pointer;
  transition: all 0.15s ease;
}

.confirm-btn-cancel {
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121110);
  border: 1px solid var(--kz-border, #e5e0dc);
}

.confirm-btn-cancel:hover {
  border-color: var(--kz-obsidian, #121110);
}

.confirm-btn-action.is-danger {
  background: #b91c1c;
  color: #ffffff;
  border: 1px solid #b91c1c;
}

.confirm-btn-action.is-danger:hover {
  background: #991b1b;
  border-color: #991b1b;
}

.confirm-btn-action.is-primary {
  background: var(--kz-obsidian, #121110);
  color: #ffffff;
  border: 1px solid var(--kz-obsidian, #121110);
}

.confirm-btn-action.is-primary:hover {
  background: var(--kz-gold, #c5a880);
  border-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
}

.kz-confirm-fade-enter-active,
.kz-confirm-fade-leave-active {
  transition: opacity 0.16s ease;
}

.kz-confirm-fade-enter-from,
.kz-confirm-fade-leave-to {
  opacity: 0;
}
</style>
