<!--
  @view InvoiceView
  @description Printable ZATCA Phase 1 Simplified Tax Invoice / Order Receipt view rendering
  local TLV QR PNG via qrcode package, seller VAT/CR credentials (or honest unconfigured notice),
  itemized SAR pricing table, VAT extraction summary, and issued Credit Notes.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import QRCode from 'qrcode'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderRecord } from '@/types/order'

const route = useRoute()
const localeStore = useLocaleStore()
const checkoutStore = useCheckoutStore()

const invoiceOrder = ref<OrderRecord | null>(null)
const mainQrDataUrl = ref('')
const creditNoteQrs = ref<Record<string, string>>({})
const loading = ref(true)
const errorMsg = ref('')

const orderNumber = computed(() =>
  String(route.params.orderNumber || '')
    .trim()
    .toUpperCase(),
)
const tokenParam = computed(() =>
  String(route.query.token || checkoutStore.trackingToken || '').trim(),
)

function handlePrint() {
  if (typeof window !== 'undefined') window.print()
}

onMounted(async () => {
  loading.value = true
  try {
    const data = await checkoutStore.fetchInvoice(orderNumber.value, tokenParam.value)
    invoiceOrder.value = data

    if (data.invoice?.isSimplifiedTaxInvoice && data.invoice.zatcaQrBase64) {
      mainQrDataUrl.value = await QRCode.toDataURL(data.invoice.zatcaQrBase64, {
        width: 140,
        margin: 1,
      })
    }

    if (Array.isArray(data.creditNotes)) {
      const map: Record<string, string> = {}
      for (const cn of data.creditNotes) {
        if (cn.zatcaQrBase64) {
          map[cn.creditNoteNumber] = await QRCode.toDataURL(cn.zatcaQrBase64, {
            width: 110,
            margin: 1,
          })
        }
      }
      creditNoteQrs.value = map
    }
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to load invoice'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="invoice-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="toolbar no-print">
      <RouterLink
        :to="{
          path: `/orders/${orderNumber}`,
          query: tokenParam ? { token: tokenParam } : {},
        }"
        class="btn-outline"
      >
        ← {{ localeStore.dict.orders.detailHeading }}
      </RouterLink>
      <button v-if="invoiceOrder" type="button" class="btn-print" @click="handlePrint">
        {{ localeStore.dict.orders.printReceiptBtn }}
      </button>
    </div>

    <div v-if="loading" class="sheet">...</div>
    <div v-else-if="errorMsg" class="sheet err-txt">{{ errorMsg }}</div>

    <article v-else-if="invoiceOrder" class="sheet">
      <header class="inv-header">
        <div>
          <h1>
            {{
              invoiceOrder.invoice?.isSimplifiedTaxInvoice
                ? localeStore.dict.orders.invoiceSimplifiedTitle
                : localeStore.dict.orders.invoiceTitle
            }}
          </h1>
          <p class="mono">
            {{ invoiceOrder.invoice?.invoiceNumber || invoiceOrder.orderNumber }}
          </p>
        </div>

        <div v-if="mainQrDataUrl" class="qr-box">
          <img :src="mainQrDataUrl" alt="ZATCA QR" class="qr-img" />
          <small>{{ localeStore.dict.orders.invoiceQrHint }}</small>
        </div>
      </header>

      <div v-if="!invoiceOrder.invoice?.isSimplifiedTaxInvoice" class="non-tax-warn">
        {{ localeStore.dict.orders.invoiceNonTaxNotice }}
      </div>

      <section class="meta-grid">
        <div class="meta-col">
          <p v-if="invoiceOrder.invoice?.sellerName">
            <strong>{{ localeStore.dict.orders.invoiceSellerLabel }}:</strong>
            {{ invoiceOrder.invoice.sellerName }}
          </p>
          <p v-if="invoiceOrder.invoice?.vatNumber" class="mono">
            <strong>{{ localeStore.dict.orders.invoiceVatTrnLabel }}:</strong>
            {{ invoiceOrder.invoice.vatNumber }}
          </p>
          <p v-if="invoiceOrder.invoice?.crNumber" class="mono">
            <strong>{{ localeStore.dict.orders.invoiceCrLabel }}:</strong>
            {{ invoiceOrder.invoice.crNumber }}
          </p>
        </div>
        <div class="meta-col">
          <p>
            <strong>{{ localeStore.dict.orders.orderNumberLabel }}:</strong>
            <span class="mono">{{ invoiceOrder.orderNumber }}</span>
          </p>
          <p>
            <strong>{{ localeStore.dict.orders.invoiceDateLabel }}:</strong>
            <span class="mono">
              {{
                new Date(invoiceOrder.invoice?.issuedAt || invoiceOrder.createdAt).toLocaleString(
                  localeStore.currentLocale === 'ar' ? 'ar-SA' : 'en-US',
                )
              }}
            </span>
          </p>
          <p>
            <strong>{{ invoiceOrder.customer.name }}</strong> • {{ invoiceOrder.customer.email }}
          </p>
        </div>
      </section>

      <table class="inv-table">
        <thead>
          <tr>
            <th>#</th>
            <th>{{ localeStore.dict.adminOrders.colOrder }}</th>
            <th class="text-end">Qty</th>
            <th class="text-end">Unit (SAR)</th>
            <th class="text-end">Total (SAR)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, i) in invoiceOrder.items" :key="`${item.productId}_${item.variantSku}`">
            <td class="mono">{{ i + 1 }}</td>
            <td>
              <strong>{{ localeStore.localize(item.name) }}</strong>
              <div class="sku-sub mono">{{ item.variantSku }}</div>
            </td>
            <td class="mono text-end">{{ item.quantity }}</td>
            <td class="mono text-end">{{ item.unitPrice.toFixed(2) }}</td>
            <td class="mono text-end">{{ item.lineSubtotal.toFixed(2) }}</td>
          </tr>
        </tbody>
      </table>

      <div class="inv-totals">
        <div class="t-row">
          <span>{{ localeStore.dict.orders.invoiceSubtotalExclVat }}</span>
          <span class="mono">{{ invoiceOrder.pricing.subtotalExclVat.toFixed(2) }} SAR</span>
        </div>
        <div class="t-row">
          <span>{{ localeStore.dict.checkout.shippingRowLabel }}</span>
          <span class="mono">{{ invoiceOrder.pricing.shippingFee.toFixed(2) }} SAR</span>
        </div>
        <div class="t-row">
          <span>
            {{
              localeStore.dict.orders.invoiceVatLine.replace(
                '{rate}',
                String(invoiceOrder.pricing.taxRatePercent),
              )
            }}
          </span>
          <span class="mono">{{ invoiceOrder.pricing.vatAmount.toFixed(2) }} SAR</span>
        </div>
        <div class="t-row t-grand">
          <strong>{{ localeStore.dict.orders.invoiceTotalInclVat }}</strong>
          <strong class="mono">{{ invoiceOrder.pricing.total.toFixed(2) }} SAR</strong>
        </div>
      </div>

      <!-- Credit Notes / Refunds -->
      <section v-if="invoiceOrder.creditNotes?.length" class="cn-section">
        <h3>{{ localeStore.dict.orders.creditNotesHeading }}</h3>
        <div v-for="cn in invoiceOrder.creditNotes" :key="cn.creditNoteNumber" class="cn-card">
          <div>
            <strong class="mono">{{ cn.creditNoteNumber }}</strong>
            <p>{{ cn.reason }}</p>
            <strong class="mono">−{{ cn.amount.toFixed(2) }} SAR</strong>
          </div>
          <img
            v-if="creditNoteQrs[cn.creditNoteNumber]"
            :src="creditNoteQrs[cn.creditNoteNumber]"
            alt="Credit Note ZATCA QR"
            class="qr-img"
          />
        </div>
      </section>
    </article>
  </div>
</template>

<style scoped>
.invoice-page {
  min-height: 100vh;
  background: var(--kz-surface-stone, #f5f3ef);
  padding: 1.5rem 1rem 3rem;
}

.toolbar {
  max-width: 820px;
  margin: 0 auto 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-outline,
.btn-print {
  padding: 0.6rem 1rem;
  border-radius: 0px !important;
  font-weight: 600;
  font-size: 0.86rem;
  text-decoration: none;
  cursor: pointer;
}

.btn-outline {
  background: #ffffff;
  border: 1px solid var(--kz-border, #e5e2dc);
  color: #0a0a0a;
}

.btn-print {
  background: #0a0a0a;
  border: 1px solid #0a0a0a;
  color: #ffffff;
}

.sheet {
  max-width: 820px;
  margin: 0 auto;
  background: #ffffff;
  border: 1px solid #0a0a0a;
  padding: 2rem;
  color: #0a0a0a;
}

.inv-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 1.25rem;
  border-bottom: 2px solid #0a0a0a;
}

.inv-header h1 {
  margin: 0 0 0.35rem;
  font-size: 1.35rem;
}

.qr-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.qr-img {
  width: 120px;
  height: 120px;
  image-rendering: pixelated;
  border: 1px solid #e5e2dc;
}

.qr-box small {
  font-size: 0.7rem;
  color: #555555;
}

.non-tax-warn {
  margin-top: 1rem;
  padding: 0.65rem;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  color: #92400e;
  font-size: 0.84rem;
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid #e5e2dc;
  font-size: 0.86rem;
}

.meta-col p {
  margin: 0.25rem 0;
}

.inv-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

.inv-table th,
.inv-table td {
  padding: 0.65rem 0.5rem;
  border-bottom: 1px solid #e5e2dc;
  text-align: start;
  font-size: 0.86rem;
}

.sku-sub {
  font-size: 0.75rem;
  color: #666666;
}

.text-end {
  text-align: end !important;
}

.inv-totals {
  margin-top: 1.25rem;
  margin-inline-start: auto;
  max-width: 340px;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  font-size: 0.88rem;
}

.t-row {
  display: flex;
  justify-content: space-between;
}

.t-grand {
  border-top: 2px solid #0a0a0a;
  padding-top: 0.65rem;
  font-size: 1rem;
}

.cn-section {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #0a0a0a;
}

.cn-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid #e5e2dc;
  margin-top: 0.5rem;
}

@media print {
  .no-print {
    display: none !important;
  }
  .invoice-page {
    background: #ffffff;
    padding: 0;
  }
  .sheet {
    border: none;
    padding: 0;
  }
}
</style>
