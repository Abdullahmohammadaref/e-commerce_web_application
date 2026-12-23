<!--
  @view ReturnWarrantyView
  @description Customer self-service intake (/account/orders/:orderNumber/return) strictly separating
  15-day Return (configurable returnWindowDays) and 5-Year Warranty claims per item and quantity.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderRecord } from '@/types/order'
import type { ClaimType, ReturnClaimRecord } from '@/types/support'

const route = useRoute()
const authStore = useAuthStore()
const checkoutStore = useCheckoutStore()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const orderNumber = computed(() =>
  String(route.params.orderNumber || '')
    .trim()
    .toUpperCase(),
)

const order = ref<OrderRecord | null>(null)
const existingClaims = ref<ReturnClaimRecord[]>([])
const loading = ref(true)
const submitting = ref(false)
const errorMsg = ref('')
const createdClaim = ref<ReturnClaimRecord | null>(null)

const claimType = ref<ClaimType>('return')
const customerNote = ref('')

const itemSelections = ref<Record<string, { selected: boolean; quantity: number; reason: string }>>(
  {},
)

function claimedQtyForSku(sku: string): number {
  let total = 0
  for (const c of existingClaims.value) {
    if (c.status === 'rejected') continue
    for (const ci of c.items) {
      if (ci.variantSku.toLowerCase() === sku.toLowerCase()) total += ci.quantity
    }
  }
  return total
}

function remainingQtyForItem(sku: string, purchasedQty: number): number {
  return Math.max(0, purchasedQty - claimedQtyForSku(sku))
}

const hasAnyRemainingItem = computed(() =>
  Boolean(order.value?.items.some((i) => remainingQtyForItem(i.variantSku, i.quantity) > 0)),
)

const returnWindowDays = computed(() => {
  const days = Number(catalogStore.storefrontSettings?.paymentSettings?.returnWindowDays ?? 15)
  return Number.isFinite(days) && days >= 14 ? days : 15
})

const elapsedDays = computed(() => {
  if (!order.value) return 0
  const deliveredRaw =
    order.value.shipping?.deliveredAt || order.value.updatedAt || order.value.createdAt
  return (Date.now() - new Date(deliveredRaw).getTime()) / (24 * 60 * 60 * 1000)
})

const isReturnEligible = computed(
  () => order.value?.status === 'delivered' && elapsedDays.value <= returnWindowDays.value,
)

const isWarrantyEligible = computed(
  () => order.value?.status === 'delivered' && elapsedDays.value <= 1825,
)

async function loadOrder() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await checkoutStore.fetchOrderDetail(orderNumber.value)
    order.value = res.order
    const claimRes = await fetch(
      `${API_BASE}/api/returns?orderNumber=${encodeURIComponent(res.order.orderNumber)}`,
      { headers: authStore.getSessionHeaders(false) },
    )
    if (claimRes.ok) {
      const claimData = await claimRes.json()
      existingClaims.value = Array.isArray(claimData.claims)
        ? (claimData.claims as ReturnClaimRecord[])
        : []
    }
    const map: Record<string, { selected: boolean; quantity: number; reason: string }> = {}
    for (const item of res.order.items) {
      map[item.variantSku] = {
        selected: false,
        quantity: 1,
        reason: '',
      }
    }
    itemSelections.value = map
    if (!isReturnEligible.value && isWarrantyEligible.value) {
      claimType.value = 'warranty'
    }
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to load order'
  } finally {
    loading.value = false
  }
}

async function submitClaim() {
  if (!order.value) return
  const chosen = order.value.items
    .filter((i) => itemSelections.value[i.variantSku]?.selected)
    .map((i) => {
      const sel = itemSelections.value[i.variantSku]!
      return {
        productId: i.productId,
        variantSku: i.variantSku,
        quantity: Math.min(i.quantity, Math.max(1, Number(sel.quantity) || 1)),
        reason: sel.reason.trim(),
      }
    })

  if (chosen.length === 0) {
    errorMsg.value = localeStore.isRtl
      ? 'اختر منتجاً واحداً على الأقل'
      : 'Please select at least one item'
    return
  }
  if (chosen.some((c) => !c.reason)) {
    errorMsg.value = localeStore.isRtl
      ? 'يرجى كتابة سبب الطلب لكل منتج محدد'
      : 'Please enter a reason for each selected item'
    return
  }

  submitting.value = true
  errorMsg.value = ''
  try {
    const res = await fetch(`${API_BASE}/api/returns`, {
      method: 'POST',
      headers: authStore.getSessionHeaders(true),
      body: JSON.stringify({
        orderNumber: order.value.orderNumber,
        type: claimType.value,
        items: chosen,
        customerNote: customerNote.value.trim(),
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Failed to submit request')
    createdClaim.value = data.claim as ReturnClaimRecord
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Request failed'
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadOrder()
})
</script>

<template>
  <main class="claim-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="top-row">
      <RouterLink :to="`/orders/${orderNumber}`" class="back-link">
        ← {{ localeStore.isRtl ? 'العودة لتفاصيل الطلب' : 'Back to Order Details' }}
      </RouterLink>
    </div>

    <h1>
      {{ localeStore.isRtl ? 'طلب استرجاع أو ضمان' : 'Return or Warranty Request' }}
      <span class="mono">{{ orderNumber }}</span>
    </h1>

    <div v-if="loading" class="card">...</div>
    <div v-else-if="createdClaim" class="card ok-card">
      <h2>
        {{ localeStore.isRtl ? 'تم استلام طلبك بنجاح' : 'Request Submitted Successfully' }}
      </h2>
      <p>
        {{ localeStore.isRtl ? 'رقم الطلب:' : 'Claim Number:' }}
        <strong class="mono">{{ createdClaim.claimNumber }}</strong>
      </p>
      <p class="sub">
        {{
          localeStore.isRtl
            ? 'حالة طلب الشراء الأساسية لن تتغير، وسيتواصل معك فريقنا قريباً.'
            : 'Your original order status remains unchanged. Our team will review your request shortly.'
        }}
      </p>
      <RouterLink :to="`/orders/${orderNumber}`" class="btn-solid">
        {{ localeStore.isRtl ? 'العودة للطلب' : 'Back to Order' }}
      </RouterLink>
    </div>

    <div v-else-if="order" class="card">
      <div v-if="errorMsg" class="alert err">{{ errorMsg }}</div>

      <div class="type-grid">
        <button
          type="button"
          class="type-btn"
          :class="{ active: claimType === 'return' }"
          :disabled="!isReturnEligible"
          @click="claimType = 'return'"
        >
          <strong>
            {{
              localeStore.isRtl
                ? `استرجاع (${returnWindowDays} يوماً)`
                : `Return (${returnWindowDays}-Day Window)`
            }}
          </strong>
          <span>
            {{
              isReturnEligible
                ? localeStore.isRtl
                  ? 'متاح لهذا الطلب'
                  : 'Eligible for this order'
                : localeStore.isRtl
                  ? 'انتهت مدة الاسترجاع'
                  : 'Return window expired'
            }}
          </span>
        </button>

        <button
          type="button"
          class="type-btn"
          :class="{ active: claimType === 'warranty' }"
          :disabled="!isWarrantyEligible"
          @click="claimType = 'warranty'"
        >
          <strong>{{ localeStore.isRtl ? 'ضمان 5 سنوات' : '5-Year Warranty' }}</strong>
          <span>
            {{
              isWarrantyEligible
                ? localeStore.isRtl
                  ? 'متاح لعيوب التصنيع والأعطال'
                  : 'Available for defects & failures'
                : localeStore.isRtl
                  ? 'غير متاح'
                  : 'Not eligible'
            }}
          </span>
        </button>
      </div>

      <div class="items-section">
        <h2>{{ localeStore.isRtl ? 'اختر المنتجات والكميات' : 'Select Items & Quantities' }}</h2>
        <article v-for="item in order.items" :key="item.variantSku" class="item-row">
          <template v-if="itemSelections[item.variantSku]">
            <label class="item-check">
              <input
                v-model="itemSelections[item.variantSku].selected"
                type="checkbox"
                :disabled="remainingQtyForItem(item.variantSku, item.quantity) === 0"
              />
              <div>
                <strong>{{ localeStore.isRtl ? item.name.ar : item.name.en }}</strong>
                <div class="meta mono">
                  {{ item.variantSku }} • {{ localeStore.isRtl ? 'المشترى:' : 'Purchased:' }}
                  {{ item.quantity }} •
                  {{ localeStore.isRtl ? 'تم طلبه:' : 'Already requested:' }}
                  {{ claimedQtyForSku(item.variantSku) }} •
                  {{ localeStore.isRtl ? 'المتبقي:' : 'Remaining:' }}
                  {{ remainingQtyForItem(item.variantSku, item.quantity) }}
                </div>
              </div>
            </label>

            <div
              v-if="
                itemSelections[item.variantSku].selected &&
                remainingQtyForItem(item.variantSku, item.quantity) > 0
              "
              class="item-inputs"
            >
              <div>
                <label class="lbl">{{
                  localeStore.isRtl ? 'الكمية المطلوب إرجاعها' : 'Quantity'
                }}</label>
                <input
                  v-model.number="itemSelections[item.variantSku].quantity"
                  type="number"
                  min="1"
                  :max="remainingQtyForItem(item.variantSku, item.quantity)"
                  class="inp qty-inp mono"
                />
              </div>
              <div class="reason-col">
                <label class="lbl">{{ localeStore.isRtl ? 'السبب' : 'Reason' }}</label>
                <input
                  v-model="itemSelections[item.variantSku].reason"
                  type="text"
                  class="inp"
                  :placeholder="
                    localeStore.isRtl
                      ? 'مثال: قطعة تالفة أو تغيير رأي'
                      : 'e.g. Damaged on arrival, changed mind'
                  "
                />
              </div>
            </div>
          </template>
        </article>
      </div>

      <template v-if="hasAnyRemainingItem">
        <label class="lbl">{{
          localeStore.isRtl ? 'ملاحظات إضافية (اختياري)' : 'Additional Notes (optional)'
        }}</label>
        <textarea v-model="customerNote" rows="3" class="inp"></textarea>

        <div class="actions">
          <button type="button" class="btn-solid" :disabled="submitting" @click="submitClaim">
            {{ submitting ? '...' : localeStore.isRtl ? 'إرسال الطلب' : 'Submit Request' }}
          </button>
        </div>
      </template>
      <p v-else class="sub">
        {{
          localeStore.isRtl
            ? 'تم تقديم طلب استرجاع أو ضمان لجميع منتجات هذا الطلب مسبقاً.'
            : 'All items in this order already have an active return or warranty request.'
        }}
      </p>
    </div>
  </main>
</template>

<style scoped>
.claim-page {
  max-width: 860px;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.back-link {
  color: #0a0a0a;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
}

h1 {
  margin: 0;
  font-size: 1.5rem;
}

.card {
  border: 1px solid #e5e2dc;
  background: #ffffff;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.ok-card {
  border-color: #15803d;
  background: #f0fdf4;
  align-items: flex-start;
}

.sub {
  margin: 0;
  color: #5c554e;
  font-size: 0.9rem;
}

.alert.err {
  padding: 0.75rem 1rem;
  border: 1px solid #b91c1c;
  background: #fef2f2;
  color: #991b1b;
  font-size: 0.9rem;
}

.type-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

@media (max-width: 640px) {
  .type-grid {
    grid-template-columns: 1fr;
  }
}

.type-btn {
  padding: 1rem;
  border: 1px solid #d4cfc7;
  background: #ffffff;
  color: #0a0a0a;
  text-align: start;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  cursor: pointer;
}

.type-btn.active {
  border-color: #0a0a0a;
  background: #0a0a0a;
  color: #ffffff;
}

.type-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.type-btn span {
  font-size: 0.82rem;
  opacity: 0.85;
}

.items-section h2 {
  margin: 0 0 0.75rem;
  font-size: 1.05rem;
}

.item-row {
  border: 1px solid #e5e2dc;
  padding: 0.9rem;
  margin-bottom: 0.65rem;
  background: #fcfbf9;
}

.item-check {
  display: flex;
  gap: 0.7rem;
  align-items: flex-start;
  cursor: pointer;
}

.meta {
  font-size: 0.78rem;
  color: #5c554e;
  margin-top: 0.15rem;
}

.item-inputs {
  margin-top: 0.85rem;
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.reason-col {
  flex: 1;
  min-width: 220px;
}

.qty-inp {
  width: 90px;
}

.lbl {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.inp {
  width: 100%;
  padding: 0.6rem 0.75rem;
  border: 1px solid #d4cfc7;
  background: #ffffff;
}

.actions {
  display: flex;
  justify-content: flex-end;
}

.btn-solid {
  display: inline-block;
  padding: 0.65rem 1.3rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
  cursor: pointer;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
