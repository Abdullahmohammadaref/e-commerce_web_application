<!--
  @component ShareModal
  @description Accountless public link generator and sharing modal for Wishlist and Cart snapshots,
  supporting one-click copy, WhatsApp deep links, and Email sharing.
-->

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useCartStore } from '@/stores/cartStore'
import { useLocaleStore } from '@/stores/locale'

const wishlistStore = useWishlistStore()
const cartStore = useCartStore()
const localeStore = useLocaleStore()

const shareUrl = ref('')
const isGenerating = ref(false)
const hasCopied = ref(false)
const errorMessage = ref('')

const generateShareUrl = async () => {
  if (!wishlistStore.isShareModalOpen) return
  isGenerating.value = true
  errorMessage.value = ''
  hasCopied.value = false
  try {
    const payload =
      wishlistStore.shareTargetType === 'cart'
        ? await cartStore.createShareLink()
        : await wishlistStore.createShareLink()
    const origin = window.location.origin
    const path = payload.shareUrl.startsWith('/') ? payload.shareUrl : `/${payload.shareUrl}`
    shareUrl.value = `${origin}${path}`
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to generate share link'
  } finally {
    isGenerating.value = false
  }
}

watch(
  () => [wishlistStore.isShareModalOpen, wishlistStore.shareTargetType] as const,
  ([isOpen]) => {
    if (isOpen) {
      generateShareUrl()
    } else {
      shareUrl.value = ''
      hasCopied.value = false
      errorMessage.value = ''
    }
  },
)

const copyToClipboard = async () => {
  if (!shareUrl.value) return
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    hasCopied.value = true
    window.setTimeout(() => {
      hasCopied.value = false
    }, 2400)
  } catch {
    const input = document.getElementById('kz-share-url-input') as HTMLInputElement | null
    if (input) {
      input.select()
      document.execCommand('copy')
      hasCopied.value = true
    }
  }
}

const openWhatsApp = () => {
  if (!shareUrl.value) return
  const prefix =
    wishlistStore.shareTargetType === 'cart'
      ? localeStore.dict.share.whatsappCartText
      : localeStore.dict.share.whatsappWishlistText
  const text = encodeURIComponent(`${prefix}\n${shareUrl.value}`)
  window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer')
}

const openEmail = () => {
  if (!shareUrl.value) return
  const subject = encodeURIComponent(
    wishlistStore.shareTargetType === 'cart'
      ? localeStore.dict.share.shareCartTitle
      : localeStore.dict.share.shareWishlistTitle,
  )
  const prefix =
    wishlistStore.shareTargetType === 'cart'
      ? localeStore.dict.share.whatsappCartText
      : localeStore.dict.share.whatsappWishlistText
  const body = encodeURIComponent(`${prefix}\n\n${shareUrl.value}`)
  window.location.href = `mailto:?subject=${subject}&body=${body}`
}

const closeModal = () => {
  wishlistStore.closeShareModal()
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && wishlistStore.isShareModalOpen) {
    closeModal()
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
    <Transition name="kz-fade">
      <div
        v-if="wishlistStore.isShareModalOpen"
        class="modal-backdrop"
        :dir="localeStore.isRtl ? 'rtl' : 'ltr'"
        @click.self="closeModal"
      >
        <section
          class="share-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="
            wishlistStore.shareTargetType === 'cart'
              ? localeStore.dict.share.shareCartTitle
              : localeStore.dict.share.shareWishlistTitle
          "
        >
          <header class="modal-header">
            <div>
              <h2 class="modal-title">
                {{
                  wishlistStore.shareTargetType === 'cart'
                    ? localeStore.dict.share.shareCartTitle
                    : localeStore.dict.share.shareWishlistTitle
                }}
              </h2>
              <p class="modal-subtitle">
                {{
                  wishlistStore.shareTargetType === 'cart'
                    ? localeStore.dict.share.shareCartSubtitle
                    : localeStore.dict.share.shareWishlistSubtitle
                }}
              </p>
            </div>
            <button
              type="button"
              class="close-btn"
              :aria-label="localeStore.dict.share.close"
              @click="closeModal"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </header>

          <div class="modal-body">
            <label for="kz-share-url-input" class="field-label">
              {{ localeStore.dict.share.directLinkLabel }}
            </label>

            <p v-if="errorMessage" class="error-banner">{{ errorMessage }}</p>

            <div class="copy-row">
              <input
                id="kz-share-url-input"
                type="text"
                readonly
                class="share-input"
                :value="isGenerating ? '...' : shareUrl"
              />
              <button
                type="button"
                class="copy-btn"
                :disabled="isGenerating || !shareUrl"
                @click="copyToClipboard"
              >
                {{ hasCopied ? localeStore.dict.share.copied : localeStore.dict.share.copyLink }}
              </button>
            </div>

            <div class="channels-section">
              <p class="field-label">{{ localeStore.dict.share.quickChannels }}</p>
              <div class="channels-grid">
                <button
                  type="button"
                  class="channel-btn whatsapp"
                  :disabled="isGenerating || !shareUrl"
                  @click="openWhatsApp"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                    />
                  </svg>
                  <span>{{ localeStore.dict.share.whatsappChannel }}</span>
                </button>

                <button
                  type="button"
                  class="channel-btn email"
                  :disabled="isGenerating || !shareUrl"
                  @click="openEmail"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <rect x="2" y="4" width="20" height="16" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <span>{{ localeStore.dict.share.emailChannel }}</span>
                </button>
              </div>
            </div>

            <p class="validity-notice">{{ localeStore.dict.share.validityNotice }}</p>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: rgba(10, 10, 10, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.share-modal {
  width: min(520px, 100%);
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.25rem 1.4rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.modal-title {
  margin: 0;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.35rem;
  font-weight: 600;
}

.modal-subtitle {
  margin: 0.35rem 0 0;
  font-size: 0.86rem;
  color: var(--kz-text-secondary, #555555);
  line-height: 1.45;
}

.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.2rem;
  height: 2.2rem;
  background: transparent;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  cursor: pointer;
  flex-shrink: 0;
}

.close-btn:hover {
  background: var(--kz-obsidian, #0a0a0a);
  border-color: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
}

.modal-body {
  padding: 1.4rem;
}

.field-label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--kz-text-secondary, #555555);
}

.error-banner {
  margin: 0 0 0.75rem;
  padding: 0.65rem 0.85rem;
  background: #fee2e2;
  color: #991b1b;
  font-size: 0.84rem;
  border: 1px solid #fecaca;
}

.copy-row {
  display: flex;
  gap: 0;
}

.share-input {
  flex: 1;
  min-width: 0;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  background: var(--kz-surface-stone, #f5f3ef);
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.82rem;
  color: var(--kz-text-primary, #121212);
}

.copy-btn {
  padding: 0.75rem 1.1rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.copy-btn:hover:not(:disabled) {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.copy-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.channels-section {
  margin-top: 1.25rem;
}

.channels-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.channel-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.channel-btn.whatsapp:hover:not(:disabled) {
  border-color: #166534;
  color: #166534;
}

.channel-btn.email:hover:not(:disabled) {
  border-color: var(--kz-obsidian, #0a0a0a);
  background: var(--kz-surface-stone, #f5f3ef);
}

.channel-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.validity-notice {
  margin: 1.2rem 0 0;
  padding-top: 0.9rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.78rem;
  color: var(--kz-text-muted, #777777);
  text-align: center;
}

.kz-fade-enter-active,
.kz-fade-leave-active {
  transition: opacity 0.2s ease;
}
.kz-fade-enter-from,
.kz-fade-leave-to {
  opacity: 0;
}
</style>
