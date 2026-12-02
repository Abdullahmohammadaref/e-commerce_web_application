<!--
  @view InvoiceView
  @description Printable bilingual ZATCA Phase 1 simplified tax invoice (and credit note mode) built from the
  order's frozen snapshot, with the TLV QR rendered client-side by `qrcode`. Customers save it as PDF from
  the browser print dialog (PDF libraries break Arabic shaping).
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { toDataURL } from 'qrcode'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'
import { translations } from '@/locales/translations'
import type { InvoiceResponse } from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const localeStore = useLocaleStore()

const AR = translations.ar.invoice
const EN = translations.en.invoice

const data = ref<InvoiceResponse | null>(null)
const loading = ref(true)
const notFound = ref(false)
const qrDataUrl = ref('')

const orderNumber = computed(() => String(route.params.orderNumber ?? ''))
const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
const creditMode = computed(
  () => route.query.type === 'credit-note' && Boolean(data.value?.creditNote),
)

function money(amount: number): string {
  return amount.toFixed(2)
}

function both(ar: string, en: string): string {
  return `${ar} / ${en}`
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${d.toLocaleString('ar-SA', { dateStyle: 'medium', timeStyle: 'short' })} — ${d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}`
}

function printInvoice(): void {
  window.print()
}

function toggleMode(): void {
  const query: Record<string, string> = token.value ? { token: token.value } : {}
  if (!creditMode.value) query.type = 'credit-note'
  void router.replace({ query })
}

onMounted(async () => {
  try {
    const query = token.value ? `?token=${encodeURIComponent(token.value)}` : ''
    const res = await fetch(
      `${API_BASE}/api/orders/${encodeURIComponent(orderNumber.value)}/invoice${query}`,
      {
        headers: authStore.getSessionHeaders(),
      },
    )
    if (!res.ok) {
      notFound.value = true
      return
    }
    data.value = (await res.json()) as InvoiceResponse
    if (data.value.invoice) {
      qrDataUrl.value = await toDataURL(data.value.invoice.qrTlvBase64, {
        margin: 1,
        width: 180,
        errorCorrectionLevel: 'M',
      })
    }
  } catch {
    notFound.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="invoice-page">
    <div class="toolbar no-print">
      <RouterLink to="/" class="back">Karizma Middle East</RouterLink>
      <div class="toolbar-actions">
        <button v-if="data?.creditNote" type="button" class="btn-secondary" @click="toggleMode">
          {{
            creditMode
              ? localeStore.t('invoice.showInvoice')
              : localeStore.t('invoice.showCreditNote')
          }}
        </button>
        <button v-if="data?.invoice" type="button" class="btn-primary" @click="printInvoice">
          {{ localeStore.t('invoice.print') }}
        </button>
      </div>
    </div>

    <p v-if="loading" class="state no-print">{{ localeStore.t('orderCopy.loading') }}</p>
    <p v-else-if="notFound || !data" class="state">{{ localeStore.t('invoice.notFound') }}</p>
    <p v-else-if="!data.invoice" class="state">
      {{
        data.reason === 'NOT_CONFIRMED'
          ? localeStore.t('invoice.notConfirmed')
          : localeStore.t('invoice.missingVat')
      }}
    </p>

    <article v-else class="invoice-sheet" dir="rtl">
      <header class="sheet-head">
        <div>
          <h1 class="doc-title">{{ creditMode ? AR.creditNoteTitle : AR.title }}</h1>
          <p class="doc-title-en" dir="ltr">{{ creditMode ? EN.creditNoteTitle : EN.title }}</p>
        </div>
        <img v-if="qrDataUrl" :src="qrDataUrl" alt="ZATCA QR" class="qr" />
      </header>

      <section class="meta-grid">
        <div class="meta-block">
          <h2>{{ both(AR.seller, EN.seller) }}</h2>
          <p class="strong">{{ data.invoice.seller.legalName.ar }}</p>
          <p dir="ltr" class="ltr">{{ data.invoice.seller.legalName.en }}</p>
          <p>{{ data.invoice.seller.address.ar }}</p>
          <p dir="ltr" class="ltr">{{ data.invoice.seller.address.en }}</p>
          <p>
            {{ both(AR.vatNumber, EN.vatNumber) }}:
            <span class="mono">{{ data.invoice.seller.vatNumber }}</span>
          </p>
          <p v-if="data.invoice.seller.crNumber">
            {{ both(AR.crNumber, EN.crNumber) }}:
            <span class="mono">{{ data.invoice.seller.crNumber }}</span>
          </p>
        </div>
        <div class="meta-block">
          <template v-if="creditMode && data.creditNote">
            <p>
              {{ both(AR.creditNoteNumber, EN.creditNoteNumber) }}:
              <span class="mono strong">{{ data.creditNote.number }}</span>
            </p>
            <p>
              {{ both(AR.issueDate, EN.issueDate) }}: {{ formatDate(data.creditNote.issuedAt) }}
            </p>
            <p>{{ AR.creditNoteFor.replace('{invoice}', data.invoice.number) }}</p>
            <p dir="ltr" class="ltr">
              {{ EN.creditNoteFor.replace('{invoice}', data.invoice.number) }}
            </p>
          </template>
          <template v-else>
            <p>
              {{ both(AR.invoiceNumber, EN.invoiceNumber) }}:
              <span class="mono strong">{{ data.invoice.number }}</span>
            </p>
            <p>{{ both(AR.issueDate, EN.issueDate) }}: {{ formatDate(data.invoice.issuedAt) }}</p>
          </template>
          <p>
            {{ both(AR.orderNumber, EN.orderNumber) }}:
            <span class="mono">{{ data.orderNumber }}</span>
          </p>
          <p>{{ both(AR.buyer, EN.buyer) }}: {{ data.customerName }}</p>
        </div>
      </section>

      <table class="lines">
        <thead>
          <tr>
            <th>
              {{ AR.description }}<br /><span class="en">{{ EN.description }}</span>
            </th>
            <th>
              {{ AR.qty }}<br /><span class="en">{{ EN.qty }}</span>
            </th>
            <th>
              {{ AR.unitPrice }}<br /><span class="en">{{ EN.unitPrice }}</span>
            </th>
            <th>
              {{ AR.lineTotal }}<br /><span class="en">{{ EN.lineTotal }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in data.items" :key="`${item.productId}-${item.variantSku}`">
            <td>
              {{ item.name.ar }}<br /><span class="en" dir="ltr"
                >{{ item.name.en }} · {{ item.variantSku }}</span
              >
            </td>
            <td class="mono">{{ item.quantity }}</td>
            <td class="mono">{{ money(item.unitPrice) }}</td>
            <td class="mono">{{ money(item.lineTotal) }}</td>
          </tr>
          <tr v-if="data.pricing.shippingFee > 0">
            <td>{{ both(AR.shipping, EN.shipping) }}</td>
            <td class="mono">1</td>
            <td class="mono">{{ money(data.pricing.shippingFee) }}</td>
            <td class="mono">{{ money(data.pricing.shippingFee) }}</td>
          </tr>
        </tbody>
      </table>

      <dl class="totals">
        <div>
          <dt>{{ both(AR.subtotalExclVat, EN.subtotalExclVat) }}</dt>
          <dd class="mono">{{ money(data.pricing.subtotalExclVat) }} SAR</dd>
        </div>
        <div>
          <dt>
            {{
              both(
                AR.vatAt.replace('{rate}', String(data.pricing.taxRatePercent)),
                EN.vatAt.replace('{rate}', String(data.pricing.taxRatePercent)),
              )
            }}
          </dt>
          <dd class="mono">{{ money(data.pricing.vatAmount) }} SAR</dd>
        </div>
        <div class="grand">
          <dt>{{ both(AR.totalInclVat, EN.totalInclVat) }}</dt>
          <dd class="mono">{{ money(data.pricing.total) }} SAR</dd>
        </div>
        <div v-if="creditMode && data.creditNote" class="grand credit">
          <dt>{{ both(AR.creditAmount, EN.creditAmount) }}</dt>
          <dd class="mono">−{{ money(data.creditNote.amount) }} SAR</dd>
        </div>
      </dl>

      <footer class="sheet-foot">
        <p>
          {{ AR.qrNote }} · <span dir="ltr">{{ EN.qrNote }}</span>
        </p>
      </footer>
    </article>
  </section>
</template>

<style scoped>
.invoice-page {
  min-height: 100vh;
  background: var(--kz-surface-stone);
  padding: 1.5rem 1rem 3rem;
}

.toolbar {
  max-width: 820px;
  margin: 0 auto 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.back {
  font-weight: 700;
}

.toolbar-actions {
  display: flex;
  gap: 0.6rem;
}

.btn-primary,
.btn-secondary {
  padding: 0.65rem 1rem;
  font-weight: 600;
  font-size: 0.85rem;
  border: 1px solid var(--kz-obsidian);
}

.btn-primary {
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.btn-secondary {
  background: var(--kz-surface-white);
  color: var(--kz-obsidian);
}

.state {
  max-width: 820px;
  margin: 2rem auto;
  padding: 1.5rem;
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  text-align: center;
}

.invoice-sheet {
  max-width: 820px;
  margin: 0 auto;
  background: #ffffff;
  border: 1px solid var(--kz-border);
  padding: 2rem;
  font-family: var(--kz-font-arabic);
  color: #111111;
  font-size: 0.88rem;
}

.sheet-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #111111;
}

.doc-title {
  font-size: 1.5rem;
  font-weight: 800;
}

.doc-title-en {
  font-family: var(--kz-font-sans);
  font-size: 1rem;
  color: #444444;
}

.qr {
  width: 150px;
  height: 150px;
}

.meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  padding: 1rem 0;
}

.meta-block h2 {
  font-size: 0.8rem;
  text-transform: uppercase;
  color: #666666;
  margin-bottom: 0.35rem;
}

.meta-block p {
  line-height: 1.6;
}

.ltr {
  text-align: right;
  font-family: var(--kz-font-sans);
}

.strong {
  font-weight: 700;
}

.mono {
  font-family: var(--kz-font-mono);
}

.lines {
  width: 100%;
  border-collapse: collapse;
  margin: 0.5rem 0 1rem;
}

.lines th,
.lines td {
  border: 1px solid #d0d0d0;
  padding: 0.5rem 0.6rem;
  text-align: start;
  vertical-align: top;
}

.lines th {
  background: #f3f3f3;
  font-size: 0.8rem;
}

.en {
  font-family: var(--kz-font-sans);
  font-size: 0.75rem;
  color: #555555;
  font-weight: 400;
}

.totals {
  margin-inline-start: auto;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.totals div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.totals .grand {
  font-weight: 800;
  border-top: 2px solid #111111;
  padding-top: 0.5rem;
}

.totals .credit {
  color: #8e1c1c;
}

.sheet-foot {
  margin-top: 1.5rem;
  padding-top: 0.75rem;
  border-top: 1px solid #d0d0d0;
  font-size: 0.75rem;
  color: #555555;
  text-align: center;
}

@media print {
  .no-print {
    display: none !important;
  }

  .invoice-page {
    background: #ffffff;
    padding: 0;
  }

  .invoice-sheet {
    border: none;
    max-width: none;
    padding: 0;
  }
}

@media (max-width: 640px) {
  .meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>
