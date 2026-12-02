<!--
  @component MoyasarPaymentForm
  @description Loads the official Moyasar payment form (moyasar-payment-form 2.3.1 from jsDelivr) and
  fulfills the backend-created payment intent with the publishable key. Card data goes straight to
  Moyasar; after 3-D Secure the shopper returns to /checkout/callback for server-side verification.
-->

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useLocaleStore } from '@/stores/locale'
import type { MoyasarClientConfig } from '@/types/order'

interface MoyasarInitOptions {
  element: string
  amount: number
  currency: string
  description: string
  publishable_api_key: string
  callback_url: string
  methods: string[]
  supported_networks: string[]
  language: 'ar' | 'en'
  metadata: Record<string, string>
  use_payment_intent: boolean
  payment_intent: { id: string; client_secret: string }
  on_failure?: (error: unknown) => void
}

interface MoyasarGlobal {
  init(options: MoyasarInitOptions): void
}

const MOYASAR_VERSION = '2.3.1'
const SCRIPT_URL = `https://cdn.jsdelivr.net/npm/moyasar-payment-form@${MOYASAR_VERSION}/dist/moyasar.umd.min.js`
const STYLE_URL = `https://cdn.jsdelivr.net/npm/moyasar-payment-form@${MOYASAR_VERSION}/dist/moyasar.css`

const props = defineProps<{
  config: MoyasarClientConfig
}>()

const emit = defineEmits<{
  (event: 'error', message: string): void
}>()

const localeStore = useLocaleStore()
const t = localeStore.t
const formClass = `mysr-form-${Math.random().toString(36).slice(2, 10)}`
const loading = ref(true)
const failed = ref(false)

function loadStyle(): void {
  if (document.querySelector(`link[href="${STYLE_URL}"]`)) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = STYLE_URL
  document.head.appendChild(link)
}

function loadScript(): Promise<MoyasarGlobal> {
  const existing = (window as unknown as { Moyasar?: MoyasarGlobal }).Moyasar
  if (existing) return Promise.resolve(existing)
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => {
      const loaded = (window as unknown as { Moyasar?: MoyasarGlobal }).Moyasar
      if (loaded) resolve(loaded)
      else reject(new Error('Moyasar did not load'))
    }
    script.onerror = () => reject(new Error('Moyasar script failed to load'))
    document.head.appendChild(script)
  })
}

async function mountForm(): Promise<void> {
  loading.value = true
  failed.value = false
  try {
    loadStyle()
    const moyasar = await loadScript()
    const c = props.config
    moyasar.init({
      element: `.${formClass}`,
      amount: c.amountHalalas,
      currency: c.currency,
      description: c.description,
      publishable_api_key: c.publishableKey,
      callback_url: c.callbackUrl,
      methods: c.methods,
      supported_networks: c.supportedNetworks,
      language: localeStore.currentLocale,
      metadata: c.metadata,
      use_payment_intent: true,
      payment_intent: { id: c.intentId, client_secret: c.clientSecret },
      on_failure: () => emit('error', t('checkout.cardFormError')),
    })
  } catch {
    failed.value = true
    emit('error', t('checkout.cardFormError'))
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void mountForm()
})

watch(
  () => props.config.intentId,
  () => {
    void mountForm()
  },
)
</script>

<template>
  <section class="moyasar-wrap">
    <h3 class="moyasar-title">{{ t('checkout.cardFormTitle') }}</h3>
    <p v-if="loading" class="moyasar-muted">{{ t('checkout.cardFormLoading') }}</p>
    <p v-if="failed" class="moyasar-error">{{ t('checkout.cardFormError') }}</p>
    <div :key="props.config.intentId" :class="formClass" class="moyasar-form"></div>
    <p class="moyasar-muted small">{{ t('checkout.cardDataNote') }}</p>
  </section>
</template>

<style scoped>
.moyasar-wrap {
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-white);
  padding: 1.25rem;
}

.moyasar-title {
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
}

.moyasar-form {
  min-height: 120px;
}

.moyasar-muted {
  font-size: 0.82rem;
  color: var(--kz-text-muted);
}

.moyasar-muted.small {
  font-size: 0.75rem;
  margin-top: 0.75rem;
}

.moyasar-error {
  font-size: 0.85rem;
  color: #c62828;
  margin-bottom: 0.5rem;
}
</style>
