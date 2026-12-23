<!--
  @view AdminPromotionsView
  @description Manager/Admin Promotions & Single-Use Store Credit Vouchers hub (/admin/promotions).
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useAuthStore } from '@/stores/authStore'

interface CouponRow {
  _id: string
  code: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  minOrderAmount: number
  maxUses: number
  usedCount: number
  isStoreCredit: boolean
  issuedForClaim?: string
  isActive: boolean
}

const authStore = useAuthStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const coupons = ref<CouponRow[]>([])
const errorMsg = ref('')
const code = ref('')
const discountType = ref<'percentage' | 'fixed'>('percentage')
const discountValue = ref(10)
const minOrderAmount = ref(0)
const maxUses = ref(0)

async function loadCoupons() {
  errorMsg.value = ''
  const res = await fetch(`${API_BASE}/api/coupons`, {
    headers: authStore.getSessionHeaders(false),
  })
  const data = await res.json()
  if (!res.ok) {
    errorMsg.value = data.message || 'Failed to load coupons'
    return
  }
  coupons.value = (data.coupons || []) as CouponRow[]
}

async function createCoupon() {
  errorMsg.value = ''
  const res = await fetch(`${API_BASE}/api/coupons`, {
    method: 'POST',
    headers: authStore.getSessionHeaders(true),
    body: JSON.stringify({
      code: code.value,
      discountType: discountType.value,
      discountValue: discountValue.value,
      minOrderAmount: minOrderAmount.value,
      maxUses: maxUses.value,
    }),
  })
  const data = await res.json()
  if (!res.ok) {
    errorMsg.value = data.message || 'Failed to create coupon'
    return
  }
  code.value = ''
  await loadCoupons()
}

async function removeCoupon(id: string) {
  await fetch(`${API_BASE}/api/coupons/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authStore.getSessionHeaders(false),
  })
  await loadCoupons()
}

onMounted(loadCoupons)
</script>

<template>
  <AdminLayout :breadcrumbs="[{ label: 'Promotions' }]" active-nav="promotions">
    <div class="page">
      <h1>Promotions & Store Credit Vouchers</h1>
      <div v-if="errorMsg" class="alert err">{{ errorMsg }}</div>

      <form class="card form-row" @submit.prevent="createCoupon">
        <input
          v-model="code"
          type="text"
          required
          placeholder="CODE (e.g. SAVE10)"
          class="inp mono"
        />
        <select v-model="discountType" class="inp">
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed (SAR)</option>
        </select>
        <input
          v-model.number="discountValue"
          type="number"
          min="1"
          step="0.01"
          class="inp mono"
          placeholder="Value"
        />
        <input
          v-model.number="minOrderAmount"
          type="number"
          min="0"
          class="inp mono"
          placeholder="Min SAR"
        />
        <input
          v-model.number="maxUses"
          type="number"
          min="0"
          class="inp mono"
          placeholder="Max uses (0=∞)"
        />
        <button type="submit" class="btn-solid">Create</button>
      </form>

      <div class="card">
        <table class="tbl">
          <thead>
            <tr>
              <th>Code</th>
              <th>Type</th>
              <th>Value</th>
              <th>Uses</th>
              <th>Kind</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in coupons" :key="c._id">
              <td class="mono">
                <strong>{{ c.code }}</strong>
              </td>
              <td>{{ c.discountType }}</td>
              <td class="mono">{{ c.discountValue }}</td>
              <td class="mono">{{ c.usedCount }} / {{ c.maxUses || '∞' }}</td>
              <td>{{ c.isStoreCredit ? `Store Credit (${c.issuedForClaim})` : 'Promo' }}</td>
              <td>
                <button type="button" class="btn-del" @click="removeCoupon(c._id)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
h1 {
  margin: 0;
  font-size: 1.4rem;
}
.card {
  border: 1px solid #e5e2dc;
  background: #fff;
  padding: 1.15rem;
}
.form-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.inp {
  padding: 0.55rem 0.7rem;
  border: 1px solid #d4cfc7;
  background: #fff;
}
.alert.err {
  padding: 0.75rem 1rem;
  border: 1px solid #b91c1c;
  background: #fef2f2;
  color: #991b1b;
}
.btn-solid {
  padding: 0.55rem 1.1rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
.btn-del {
  padding: 0.3rem 0.6rem;
  border: 1px solid #b91c1c;
  background: #fff;
  color: #b91c1c;
  cursor: pointer;
}
.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}
.tbl th,
.tbl td {
  border-bottom: 1px solid #f0ede7;
  padding: 0.65rem;
  text-align: start;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
