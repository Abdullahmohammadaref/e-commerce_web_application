<!--
  @component ToastNotification
  @description Floating RTL-aware toast notification card rendered globally in App.vue
  matching Karizma 90-degree high-contrast geometry.
-->

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toastStore'
import { useCartStore } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useLocaleStore } from '@/stores/locale'
import noImage from '@/assets/images/no-image.svg'

const router = useRouter()
const toastStore = useToastStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const localeStore = useLocaleStore()

const toast = computed(() => toastStore.activeToast)

const resolveImage = (img?: string): string => {
  if (!img) return noImage
  if (img.startsWith('http') || img.startsWith('data:')) return img
  const base = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
  return `${base}${img}`
}

const handleAction = (route?: string) => {
  if (!route) return
  toastStore.dismiss()
  if (route === '#cart-drawer') {
    cartStore.toggleDrawer(true)
    return
  }
  if (route === '#wishlist-drawer') {
    wishlistStore.toggleDrawer(true)
    return
  }
  router.push(route)
}
</script>

<template>
  <Transition name="kz-toast">
    <aside
      v-if="toast"
      class="toast-card"
      :class="[`toast-${toast.type}`, { 'is-rtl': localeStore.isRtl }]"
      role="status"
      aria-live="polite"
    >
      <div class="toast-accent" aria-hidden="true"></div>

      <div class="toast-body">
        <div v-if="toast.image" class="toast-thumb">
          <img :src="resolveImage(toast.image)" :alt="toast.title" />
        </div>
        <div v-else class="toast-icon" aria-hidden="true">
          <svg
            v-if="toast.type === 'wishlist'"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
            />
          </svg>
          <svg
            v-else-if="toast.type === 'warning' || toast.type === 'error'"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="square"
          >
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
            <path
              d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
            />
          </svg>
          <svg
            v-else
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="square"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <div class="toast-copy">
          <p class="toast-title">{{ toast.title }}</p>
          <p v-if="toast.subtitle" class="toast-subtitle">{{ toast.subtitle }}</p>
          <div v-if="toast.actionLabel || toast.secondaryActionLabel" class="toast-actions">
            <button
              v-if="toast.actionLabel && toast.actionRoute"
              type="button"
              class="toast-action-btn primary"
              @click="handleAction(toast.actionRoute)"
            >
              {{ toast.actionLabel }}
            </button>
            <button
              v-if="toast.secondaryActionLabel && toast.secondaryActionRoute"
              type="button"
              class="toast-action-btn secondary"
              @click="handleAction(toast.secondaryActionRoute)"
            >
              {{ toast.secondaryActionLabel }}
            </button>
          </div>
        </div>

        <button
          type="button"
          class="toast-close"
          :aria-label="localeStore.dict.share.close"
          @click="toastStore.dismiss()"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.toast-card {
  position: fixed;
  top: 5.5rem;
  inset-inline-end: 1.5rem;
  z-index: 1200;
  width: min(26rem, calc(100vw - 2rem));
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  box-shadow: 0 14px 34px rgba(10, 10, 10, 0.16);
}

.toast-accent {
  height: 3px;
  width: 100%;
  background: var(--kz-gold, #c5a059);
}

.toast-warning .toast-accent {
  background: #b45309;
}

.toast-error .toast-accent {
  background: #b91c1c;
}

.toast-body {
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
  padding: 0.95rem 1rem;
}

.toast-thumb {
  width: 3rem;
  height: 3rem;
  flex-shrink: 0;
  border: 1px solid var(--kz-border, #e5e2dc);
  background: var(--kz-surface-stone, #f5f3ef);
  overflow: hidden;
}

.toast-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.toast-icon {
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--kz-surface-stone, #f5f3ef);
  color: var(--kz-obsidian, #0a0a0a);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.toast-warning .toast-icon {
  color: #b45309;
}

.toast-error .toast-icon {
  color: #b91c1c;
}

.toast-copy {
  flex: 1;
  min-width: 0;
}

.toast-title {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--kz-text-primary, #121212);
}

.toast-subtitle {
  margin: 0.25rem 0 0;
  font-size: 0.82rem;
  line-height: 1.4;
  color: var(--kz-text-secondary, #555555);
}

.toast-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.65rem;
}

.toast-action-btn {
  border-radius: 0px !important;
  padding: 0.35rem 0.7rem;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.toast-action-btn.primary {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.toast-action-btn.primary:hover {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.toast-action-btn.secondary {
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.toast-action-btn.secondary:hover {
  border-color: var(--kz-obsidian, #0a0a0a);
}

.toast-close {
  flex-shrink: 0;
  background: transparent;
  border: none;
  padding: 0.2rem;
  color: var(--kz-text-muted, #777777);
  cursor: pointer;
}

.toast-close:hover {
  color: var(--kz-obsidian, #0a0a0a);
}

.kz-toast-enter-active,
.kz-toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.kz-toast-enter-from,
.kz-toast-leave-to {
  opacity: 0;
  transform: translateY(-0.5rem);
}
</style>
