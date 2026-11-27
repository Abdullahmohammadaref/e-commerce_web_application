/**
 * @file toastStore.ts
 * @description Pinia store managing transient top-end floating notifications
 * for Added to Cart, Saved to Wishlist, stock warnings, and share feedback.
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ToastNotificationPayload } from '@/types/cart'

export const useToastStore = defineStore('toast', () => {
  const activeToast = ref<ToastNotificationPayload | null>(null)
  let seq = 0
  let hideTimer: ReturnType<typeof setTimeout> | null = null

  function dismiss() {
    if (hideTimer) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
    activeToast.value = null
  }

  function showToast(payload: Omit<ToastNotificationPayload, 'id'>, durationMs = 4500) {
    if (hideTimer) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
    const id = ++seq
    activeToast.value = { id, ...payload }
    if (durationMs > 0 && typeof window !== 'undefined') {
      hideTimer = setTimeout(() => {
        if (activeToast.value?.id === id) {
          activeToast.value = null
        }
      }, durationMs)
    }
  }

  return {
    activeToast,
    showToast,
    dismiss,
  }
})
