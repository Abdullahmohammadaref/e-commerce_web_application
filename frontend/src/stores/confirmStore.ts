/**
 * @file confirmStore.ts
 * @description Promise-based Admin confirmation dialog store replacing native browser confirm() popups
 * with Karizma's centered 90-degree AdminConfirmModal.
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ConfirmDialogOptions {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
}

export const useConfirmStore = defineStore('adminConfirm', () => {
  const isOpen = ref(false)
  const title = ref('')
  const message = ref('')
  const confirmLabel = ref('')
  const cancelLabel = ref('')
  const tone = ref<'danger' | 'primary'>('danger')

  let pendingResolver: ((confirmed: boolean) => void) | null = null

  function confirm(options: ConfirmDialogOptions): Promise<boolean> {
    if (pendingResolver) {
      pendingResolver(false)
      pendingResolver = null
    }
    title.value = options.title
    message.value = options.message
    confirmLabel.value = options.confirmLabel || ''
    cancelLabel.value = options.cancelLabel || ''
    tone.value = options.tone || 'danger'
    isOpen.value = true

    return new Promise<boolean>((resolve) => {
      pendingResolver = resolve
    })
  }

  function resolveConfirm(result: boolean): void {
    isOpen.value = false
    if (pendingResolver) {
      const resolve = pendingResolver
      pendingResolver = null
      resolve(result)
    }
  }

  return {
    isOpen,
    title,
    message,
    confirmLabel,
    cancelLabel,
    tone,
    confirm,
    resolveConfirm,
  }
})
