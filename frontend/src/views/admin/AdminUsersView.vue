<!--
  @view AdminUsersView
  @description Manager/Admin Customer CRM directory (/admin/users) showing order counts and SAR spend.
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useAuthStore } from '@/stores/authStore'

interface CustomerRow {
  _id: string
  name: string
  email: string
  phone?: string
  orderCount: number
  totalSpendSar: number
}

const authStore = useAuthStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const customers = ref<CustomerRow[]>([])

onMounted(async () => {
  const res = await fetch(`${API_BASE}/api/admin/users`, {
    headers: authStore.getSessionHeaders(false),
  })
  if (res.ok) {
    const data = await res.json()
    customers.value = (data.customers || []) as CustomerRow[]
  }
})
</script>

<template>
  <AdminLayout :breadcrumbs="[{ label: 'Customers' }]" active-nav="users">
    <div class="page">
      <h1>Customers</h1>
      <div class="card">
        <table class="tbl">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Orders</th>
              <th>Total Spend (SAR)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in customers" :key="u._id">
              <td>{{ u.name }}</td>
              <td class="mono">{{ u.email }}</td>
              <td class="mono">{{ u.phone || '—' }}</td>
              <td class="mono">{{ u.orderCount }}</td>
              <td class="mono">{{ u.totalSpendSar.toFixed(2) }}</td>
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
