<!--
  @component MoyasarPaymentForm
  @description Dynamically mounts Moyasar Web Card SDK (v2.3.1 / CDN 1.14.0) with strict HTTPS
  Apple Pay config guarding, SAR minor-unit halalas pricing, order metadata, and 3DS callback routing.
-->

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useLocaleStore } from '@/stores/locale'
import type { PaymentMethod, PublicPaymentConfig } from '@/types/order'

const props = defineProps<{
  orderNumber: string
  orderId: string
  amountHalalas: number
  paymentMethod: PaymentMethod
  paymentConfig: PublicPaymentConfig
  sellerLabel?: string
}>()

const emit = defineEmits<{
  (e: 'payment-completed', transactionId: string, status: string): void
  (e: 'payment-error', message: string): void
}>()

const localeStore = useLocaleStore()
const containerRef = ref<HTMLElement | null>(null)
const loadingSdk = ref(true)
const sdkError = ref('')

const MOYASAR_JS_URL = 'https://cdn.moyasar.com/mpf/1.14.0/moyasar.js'
const MOYASAR_CSS_URL = 'https://cdn.moyasar.com/mpf/1.14.0/moyasar.css'

const isHttpsOrigin = computed(() => {
  if (typeof window === 'undefined') return false
  return window.location.protocol === 'https:'
})

function loadScriptAndStyles(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${MOYASAR_CSS_URL}"]`)) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = MOYASAR_CSS_URL
      document.head.appendChild(link)
    }

    const win = window as unknown as { Moyasar?: { init: (cfg: Record<string, unknown>) => void } }
    if (win.Moyasar && typeof win.Moyasar.init === 'function') {
      resolve()
      return
    }

    const existingScript = document.querySelector(`script[src="${MOYASAR_JS_URL}"]`)
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(), { once: true })
      existingScript.addEventListener(
        'error',
        () => reject(new Error('Failed to load Moyasar SDK')),
        {
          once: true,
        },
      )
      return
    }

    const script = document.createElement('script')
    script.src = MOYASAR_JS_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Moyasar payment library'))
    document.head.appendChild(script)
  })
}

async function mountMoyasarWidget() {
  if (!containerRef.value || !props.paymentConfig.publishableKey) {
    sdkError.value = 'Payment gateway publishable key is not configured.'
    loadingSdk.value = false
    return
  }

  loadingSdk.value = true
  sdkError.value = ''

  try {
    await loadScriptAndStyles()
    await nextTick()
    if (!containerRef.value) return

    // Reset DOM container cleanly before init
    containerRef.value.innerHTML = ''
    const win = window as unknown as { Moyasar?: { init: (cfg: Record<string, unknown>) => void } }
    if (!win.Moyasar?.init) {
      throw new Error('Moyasar form object is unavailable')
    }

    const origin = window.location.origin
    const callbackUrl = `${origin}/checkout/callback?order=${encodeURIComponent(props.orderNumber)}`

    // CRITICAL: Only include 'applepay' on real HTTPS with complete apple_pay config block
    const methods: string[] = []
    if (props.paymentMethod === 'stcpay' && props.paymentConfig.methods.stcpay) {
      methods.push('stcpay')
    } else if (
      props.paymentMethod === 'applepay' &&
      props.paymentConfig.methods.applepay &&
      isHttpsOrigin.value
    ) {
      methods.push('applepay')
    } else {
      methods.push('creditcard')
    }

    const config: Record<string, unknown> = {
      element: '.kz-moyasar-target',
      amount: Math.max(100, Math.round(props.amountHalalas)),
      currency: 'SAR',
      description: `Karizma Order ${props.orderNumber}`,
      publishable_api_key: props.paymentConfig.publishableKey,
      callback_url: callbackUrl,
      language: localeStore.currentLocale === 'ar' ? 'ar' : 'en',
      supported_networks: ['mada', 'visa', 'mastercard', 'amex'],
      methods,
      metadata: {
        order_number: props.orderNumber,
        order_id: props.orderId,
      },
      on_completed: async (payment: { id?: string; status?: string }) => {
        if (payment?.id) {
          emit('payment-completed', payment.id, payment.status || 'paid')
        }
      },
      on_failure: (err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Payment gateway error'
        emit('payment-error', msg)
      },
    }

    if (methods.includes('applepay')) {
      config.apple_pay = {
        country: 'SA',
        label: props.sellerLabel || 'Karizma Middle East',
        validate_merchant_url: 'https://api.moyasar.com/v1/applepay/initiate',
      }
    }

    win.Moyasar.init(config)
  } catch (err) {
    sdkError.value = err instanceof Error ? err.message : 'Unable to load payment form'
    emit('payment-error', sdkError.value)
  } finally {
    loadingSdk.value = false
  }
}

onMounted(() => {
  mountMoyasarWidget()
})

watch(
  () => [props.orderNumber, props.amountHalalas, props.paymentMethod],
  () => {
    mountMoyasarWidget()
  },
)

onUnmounted(() => {
  if (containerRef.value) {
    containerRef.value.innerHTML = ''
  }
})
</script>

<template>
  <div class="moyasar-shell">
    <p class="moyasar-hint">{{ localeStore.dict.checkout.paymentInitHint }}</p>

    <div v-if="paymentMethod === 'applepay' && !isHttpsOrigin" class="https-warning">
      {{ localeStore.dict.checkout.methodApplePayHttpsNote }}
    </div>

    <div v-if="loadingSdk" class="loading-box">...</div>
    <div v-if="sdkError" class="error-box">{{ sdkError }}</div>

    <div ref="containerRef" class="kz-moyasar-target" />
  </div>
</template>

<style scoped>
.moyasar-shell {
  padding: 1rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  background: var(--kz-surface-white, #ffffff);
}

.moyasar-hint {
  margin: 0 0 0.75rem;
  font-size: 0.82rem;
  color: var(--kz-text-secondary, #555555);
}

.https-warning {
  padding: 0.65rem 0.8rem;
  margin-bottom: 0.75rem;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  color: #92400e;
  font-size: 0.8rem;
}

.loading-box {
  padding: 1rem;
  text-align: center;
  font-size: 0.9rem;
  color: var(--kz-text-muted, #777777);
}

.error-box {
  padding: 0.75rem;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  font-size: 0.84rem;
  margin-bottom: 0.75rem;
}

.kz-moyasar-target :deep(input),
.kz-moyasar-target :deep(button) {
  border-radius: 0px !important;
}
</style>
