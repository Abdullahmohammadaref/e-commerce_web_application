<!--
  @view AdminTeamView
  @description Manager/Admin Staff Team roles view (/admin/team) strictly grounded to admin, manager, and employee.
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useAuthStore } from '@/stores/authStore'

interface TeamRow {
  _id: string
  name: string
  email: string
  role: 'admin' | 'manager' | 'employee'
}

const authStore = useAuthStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const members = ref<TeamRow[]>([])

async function load() {
  const res = await fetch(`${API_BASE}/api/admin/team`, {
    headers: authStore.getSessionHeaders(false),
  })
  if (res.ok) {
    const data = await res.json()
    members.value = (data.members || []) as TeamRow[]
  }
}

async function updateRole(id: string, event: Event) {
  const role = (event.target as HTMLSelectElement).value as TeamRow['role']
  await fetch(`${API_BASE}/api/admin/team/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    headers: authStore.getSessionHeaders(true),
    body: JSON.stringify({ role }),
  })
  await load()
}

onMounted(load)
</script>

<template>
  <AdminLayout :breadcrumbs="[{ label: 'Team' }]" active-nav="team">
    <div class="page">
      <h1>Staff Team & Roles</h1>
      <div class="card">
        <table class="tbl">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in members" :key="m._id">
              <td>{{ m.name }}</td>
              <td class="mono">{{ m.email }}</td>
              <td>
                <select :value="m.role" class="sel" @change="updateRole(m._id, $event)">
                  <option value="employee">employee</option>
                  <option value="manager">manager</option>
                  <option value="admin">admin</option>
                </select>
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
.sel {
  padding: 0.35rem 0.6rem;
  border: 1px solid #0a0a0a;
  background: #fff;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
