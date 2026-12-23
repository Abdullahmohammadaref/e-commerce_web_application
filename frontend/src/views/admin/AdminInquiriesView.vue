<!--
  @view AdminInquiriesView
  @description Staff Inquiries Desk (/admin/inquiries) listing customer messages from /contact.
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useAuthStore } from '@/stores/authStore'

interface InquiryRow {
  _id: string
  name: string
  email: string
  phone?: string
  subject: string
  message: string
  attachmentUrl?: string
  attachmentName?: string
  status: 'new' | 'in_review' | 'resolved'
  createdAt: string
}

const authStore = useAuthStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const inquiries = ref<InquiryRow[]>([])

async function load() {
  const res = await fetch(`${API_BASE}/api/admin/inquiries`, {
    headers: authStore.getSessionHeaders(false),
  })
  if (res.ok) {
    const data = await res.json()
    inquiries.value = (data.inquiries || []) as InquiryRow[]
  }
}

async function setStatus(id: string, status: InquiryRow['status']) {
  await fetch(`${API_BASE}/api/admin/inquiries/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: authStore.getSessionHeaders(true),
    body: JSON.stringify({ status }),
  })
  await load()
}

onMounted(load)
</script>

<template>
  <AdminLayout :breadcrumbs="[{ label: 'Inquiries' }]" active-nav="inquiries">
    <div class="page">
      <h1>Customer Inquiries</h1>
      <div v-if="inquiries.length === 0" class="card">No inquiries yet.</div>
      <article v-for="inq in inquiries" :key="inq._id" class="card">
        <div class="row-top">
          <div>
            <strong>{{ inq.subject }}</strong>
            <div class="sub">
              {{ inq.name }} • {{ inq.email }} {{ inq.phone ? `• ${inq.phone}` : '' }}
            </div>
          </div>
          <span class="pill">{{ inq.status }}</span>
        </div>
        <p class="msg">{{ inq.message }}</p>
        <a
          v-if="inq.attachmentUrl"
          :href="`${API_BASE}${inq.attachmentUrl}`"
          target="_blank"
          rel="noopener noreferrer"
          class="att"
        >
          Download: {{ inq.attachmentName || 'Attachment' }} ↗
        </a>
        <div class="actions">
          <button type="button" class="btn-outline" @click="setStatus(inq._id, 'in_review')">
            In Review
          </button>
          <button type="button" class="btn-solid" @click="setStatus(inq._id, 'resolved')">
            Mark Resolved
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
h1 {
  margin: 0;
  font-size: 1.4rem;
}
.card {
  border: 1px solid #e5e2dc;
  background: #fff;
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.row-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
}
.sub {
  color: #5c554e;
  font-size: 0.84rem;
  margin-top: 0.15rem;
}
.msg {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.5;
}
.pill {
  padding: 0.2rem 0.6rem;
  border: 1px solid #0a0a0a;
  background: #f5f3ef;
  font-size: 0.78rem;
  font-weight: 700;
}
.att {
  color: #0a0a0a;
  font-size: 0.85rem;
  text-decoration: underline;
}
.actions {
  display: flex;
  gap: 0.5rem;
}
.btn-outline {
  padding: 0.45rem 0.85rem;
  border: 1px solid #0a0a0a;
  background: #fff;
  cursor: pointer;
  font-weight: 600;
}
.btn-solid {
  padding: 0.45rem 0.95rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #fff;
  cursor: pointer;
  font-weight: 600;
}
</style>
