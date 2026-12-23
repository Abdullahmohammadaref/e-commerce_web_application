<!--
  @view AdminReturnsView
  @description Staff & Manager Returns and 5-Year Warranty execution desk (/admin/returns).
  Supports approving, rejecting, issuing store-credit vouchers, bank transfers, and Moyasar refunds (returns only).
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import type { ReturnClaimRecord } from '@/types/support'

const authStore = useAuthStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const claims = ref<ReturnClaimRecord[]>([])
const loading = ref(true)
const errorMsg = ref('')
const successMsg = ref('')
const filterType = ref<'all' | 'return' | 'warranty'>('all')
const busyClaim = ref('')

const filtered = computed(() =>
  filterType.value === 'all'
    ? claims.value
    : claims.value.filter((c) => c.type === filterType.value),
)

async function loadClaims() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await fetch(`${API_BASE}/api/admin/returns`, {
      headers: authStore.getSessionHeaders(false),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Failed to load claims')
    claims.value = (data.claims || []) as ReturnClaimRecord[]
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to load claims'
  } finally {
    loading.value = false
  }
}

async function runAction(claimNumber: string, payload: Record<string, unknown>) {
  busyClaim.value = claimNumber
  errorMsg.value = ''
  successMsg.value = ''
  try {
    const res = await fetch(
      `${API_BASE}/api/admin/returns/${encodeURIComponent(claimNumber)}/resolve`,
      {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify(payload),
      },
    )
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Action failed')
    successMsg.value = `Updated ${claimNumber} (${data.claim.status})`
    await loadClaims()
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Action failed'
  } finally {
    busyClaim.value = ''
  }
}

onMounted(loadClaims)
</script>

<template>
  <AdminLayout :breadcrumbs="[{ label: 'Returns & Warranty' }]" active-nav="returns">
    <div class="page">
      <div class="head">
        <h1>Returns & 5-Year Warranty</h1>
        <div class="filters">
          <button
            v-for="t in ['all', 'return', 'warranty']"
            :key="t"
            type="button"
            class="tab-btn"
            :class="{ active: filterType === t }"
            @click="filterType = t === 'return' ? 'return' : t === 'warranty' ? 'warranty' : 'all'"
          >
            {{ t === 'all' ? 'All' : t === 'return' ? '15-Day Returns' : '5-Year Warranty' }}
          </button>
        </div>
      </div>

      <div v-if="errorMsg" class="alert err">{{ errorMsg }}</div>
      <div v-if="successMsg" class="alert ok">{{ successMsg }}</div>

      <div v-if="loading" class="card">Loading...</div>
      <div v-else-if="filtered.length === 0" class="card">No claims found.</div>

      <article v-for="c in filtered" :key="c.claimNumber" class="card">
        <div class="row-top">
          <div>
            <strong class="mono">{{ c.claimNumber }}</strong>
            <span class="tag">{{ c.type }}</span>
            <span class="sub"
              >Order: <strong class="mono">{{ c.orderNumber }}</strong></span
            >
          </div>
          <span class="pill">{{ c.status }}</span>
        </div>

        <ul class="items">
          <li v-for="i in c.items" :key="i.variantSku">
            <strong class="mono">{{ i.variantSku }}</strong> × {{ i.quantity }} — {{ i.reason }}
          </li>
        </ul>

        <div v-if="c.refundReference" class="sub">
          Reference / Voucher: <strong class="mono">{{ c.refundReference }}</strong>
        </div>

        <div v-if="c.status !== 'resolved' && c.status !== 'rejected'" class="actions">
          <button
            type="button"
            class="btn-outline"
            :disabled="busyClaim === c.claimNumber"
            @click="runAction(c.claimNumber, { action: 'approve' })"
          >
            Approve
          </button>
          <button
            v-if="c.type === 'return'"
            type="button"
            class="btn-solid"
            :disabled="busyClaim === c.claimNumber"
            @click="runAction(c.claimNumber, { action: 'resolve', resolution: 'refund_gateway' })"
          >
            Refund via Moyasar
          </button>
          <button
            type="button"
            class="btn-outline"
            :disabled="busyClaim === c.claimNumber"
            @click="runAction(c.claimNumber, { action: 'resolve', resolution: 'store_credit' })"
          >
            Issue Store Credit
          </button>
          <button
            v-if="c.type === 'warranty'"
            type="button"
            class="btn-outline"
            :disabled="busyClaim === c.claimNumber"
            @click="
              runAction(c.claimNumber, { action: 'resolve', resolution: 'replacement_shipment' })
            "
          >
            Mark Replacement Sent
          </button>
          <button
            type="button"
            class="btn-danger"
            :disabled="busyClaim === c.claimNumber"
            @click="runAction(c.claimNumber, { action: 'reject' })"
          >
            Reject
          </button>
        </div>
      </article>
    </div>
  </AdminLayout>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}
h1 {
  margin: 0;
  font-size: 1.4rem;
}
.filters,
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.tab-btn {
  padding: 0.45rem 0.9rem;
  border: 1px solid #d4cfc7;
  background: #fff;
  cursor: pointer;
  font-weight: 600;
}
.tab-btn.active {
  background: #0a0a0a;
  color: #fff;
  border-color: #0a0a0a;
}
.card {
  border: 1px solid #e5e2dc;
  background: #fff;
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}
.row-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.tag {
  margin: 0 0.6rem;
  padding: 0.15rem 0.5rem;
  border: 1px solid #d4cfc7;
  font-size: 0.75rem;
  text-transform: uppercase;
}
.pill {
  padding: 0.2rem 0.6rem;
  background: #f5f3ef;
  border: 1px solid #0a0a0a;
  font-size: 0.78rem;
  font-weight: 700;
}
.sub {
  color: #5c554e;
  font-size: 0.85rem;
}
.items {
  margin: 0;
  padding-inline-start: 1.2rem;
  font-size: 0.9rem;
}
.alert {
  padding: 0.75rem 1rem;
  border: 1px solid;
  font-size: 0.9rem;
}
.alert.err {
  border-color: #b91c1c;
  background: #fef2f2;
  color: #991b1b;
}
.alert.ok {
  border-color: #15803d;
  background: #f0fdf4;
  color: #166534;
}
.btn-solid {
  padding: 0.5rem 0.95rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #fff;
  cursor: pointer;
  font-weight: 600;
}
.btn-outline {
  padding: 0.5rem 0.9rem;
  border: 1px solid #0a0a0a;
  background: #fff;
  color: #0a0a0a;
  cursor: pointer;
  font-weight: 600;
}
.btn-danger {
  padding: 0.5rem 0.9rem;
  border: 1px solid #b91c1c;
  background: #fff;
  color: #b91c1c;
  cursor: pointer;
  font-weight: 600;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
