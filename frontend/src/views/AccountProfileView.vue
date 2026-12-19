<!--
  @view AccountProfileView
  @description Customer account profile and Saved Address Book (/account/profile).
  Syncs addresses directly with user.addresses[] used by Checkout.
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'
import AddressModal from '@/components/account/AddressModal.vue'
import type { SavedAddressRecord } from '@/types/support'

const authStore = useAuthStore()
const localeStore = useLocaleStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const name = ref('')
const nameAr = ref('')
const phone = ref('')
const email = ref('')
const addresses = ref<SavedAddressRecord[]>([])

const loading = ref(true)
const savingProfile = ref(false)
const profileMsg = ref('')
const errorMsg = ref('')

const modalOpen = ref(false)
const editingAddress = ref<SavedAddressRecord | null>(null)

async function loadAccount() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await fetch(`${API_BASE}/api/account/profile`, {
      headers: authStore.getSessionHeaders(false),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Failed to load profile')
    const u = data.user || {}
    name.value = u.name || ''
    nameAr.value = u.nameAr || ''
    phone.value = u.phone || ''
    email.value = u.email || ''
    addresses.value = Array.isArray(u.addresses) ? (u.addresses as SavedAddressRecord[]) : []
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to load profile'
  } finally {
    loading.value = false
  }
}

async function saveProfile() {
  savingProfile.value = true
  profileMsg.value = ''
  errorMsg.value = ''
  try {
    const res = await fetch(`${API_BASE}/api/account/profile`, {
      method: 'PUT',
      headers: authStore.getSessionHeaders(true),
      body: JSON.stringify({ name: name.value, nameAr: nameAr.value, phone: phone.value }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Failed to update profile')
    profileMsg.value = localeStore.isRtl ? 'تم حفظ البيانات بنجاح' : 'Profile updated successfully'
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Update failed'
  } finally {
    savingProfile.value = false
  }
}

function openAddAddress() {
  editingAddress.value = null
  modalOpen.value = true
}

function openEditAddress(addr: SavedAddressRecord) {
  editingAddress.value = addr
  modalOpen.value = true
}

async function setDefault(id: string) {
  try {
    const res = await fetch(`${API_BASE}/api/account/addresses/${encodeURIComponent(id)}/default`, {
      method: 'PATCH',
      headers: authStore.getSessionHeaders(false),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Failed to set default')
    addresses.value = (data.addresses || []) as SavedAddressRecord[]
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Action failed'
  }
}

async function deleteAddress(id: string) {
  try {
    const res = await fetch(`${API_BASE}/api/account/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authStore.getSessionHeaders(false),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Failed to delete address')
    addresses.value = (data.addresses || []) as SavedAddressRecord[]
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Action failed'
  }
}

onMounted(() => {
  loadAccount()
})
</script>

<template>
  <main class="account-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="account-head">
      <div>
        <h1>{{ localeStore.isRtl ? 'حسابي والعناوين' : 'Account & Addresses' }}</h1>
        <p class="sub">
          {{
            localeStore.isRtl
              ? 'إدارة بياناتك الشخصية وعناوين التوصيل المحفوظة'
              : 'Manage your profile details and saved delivery addresses'
          }}
        </p>
      </div>
      <div class="head-links">
        <RouterLink to="/account/orders" class="btn-outline">
          {{ localeStore.isRtl ? 'طلباتي' : 'My Orders' }}
        </RouterLink>
      </div>
    </div>

    <div v-if="errorMsg" class="alert err">{{ errorMsg }}</div>
    <div v-if="profileMsg" class="alert ok">{{ profileMsg }}</div>

    <div v-if="loading" class="card">...</div>

    <div v-else class="grid-2">
      <section class="card">
        <h2>{{ localeStore.isRtl ? 'البيانات الشخصية' : 'Personal Details' }}</h2>
        <form class="form-col" @submit.prevent="saveProfile">
          <label class="lbl">{{ localeStore.isRtl ? 'الاسم (إنجليزي)' : 'Full Name' }}</label>
          <input v-model="name" type="text" required class="inp" />

          <label class="lbl">{{ localeStore.isRtl ? 'الاسم (عربي)' : 'Name (Arabic)' }}</label>
          <input v-model="nameAr" type="text" class="inp" />

          <label class="lbl">{{ localeStore.isRtl ? 'البريد الإلكتروني' : 'Email' }}</label>
          <input :value="email" type="email" disabled class="inp is-disabled" />

          <label class="lbl">{{ localeStore.isRtl ? 'رقم الجوال' : 'Phone Number' }}</label>
          <input v-model="phone" type="tel" class="inp mono" placeholder="+9665XXXXXXXX" />

          <button type="submit" class="btn-solid" :disabled="savingProfile">
            {{ savingProfile ? '...' : localeStore.isRtl ? 'حفظ التغييرات' : 'Save Changes' }}
          </button>
        </form>
      </section>

      <section class="card">
        <div class="sec-head">
          <h2>{{ localeStore.isRtl ? 'العناوين المحفوظة' : 'Saved Addresses' }}</h2>
          <button type="button" class="btn-solid" @click="openAddAddress">
            + {{ localeStore.isRtl ? 'إضافة عنوان' : 'Add Address' }}
          </button>
        </div>

        <div v-if="addresses.length === 0" class="empty-box">
          <p>{{ localeStore.isRtl ? 'لا توجد عناوين محفوظة بعد.' : 'No saved addresses yet.' }}</p>
          <button type="button" class="btn-outline" @click="openAddAddress">
            + {{ localeStore.isRtl ? 'إضافة عنوانك الأول' : 'Add your first address' }}
          </button>
        </div>

        <div v-else class="addr-list">
          <article v-for="addr in addresses" :key="addr._id" class="addr-card">
            <div class="addr-top">
              <strong>{{ addr.label || addr.city }}</strong>
              <span v-if="addr.isDefault" class="badge-def">
                {{ localeStore.isRtl ? 'افتراضي' : 'Default' }}
              </span>
            </div>
            <p class="addr-line">
              {{
                [addr.city, addr.district, addr.street, addr.buildingNumber]
                  .filter(Boolean)
                  .join(', ')
              }}
            </p>
            <p v-if="addr.shortCode" class="addr-meta mono">{{ addr.shortCode }}</p>
            <div class="addr-actions">
              <button
                v-if="!addr.isDefault"
                type="button"
                class="link-btn"
                @click="setDefault(addr._id)"
              >
                {{ localeStore.isRtl ? 'تعيين كافتراضي' : 'Set Default' }}
              </button>
              <button type="button" class="link-btn" @click="openEditAddress(addr)">
                {{ localeStore.isRtl ? 'تعديل' : 'Edit' }}
              </button>
              <button type="button" class="link-btn danger" @click="deleteAddress(addr._id)">
                {{ localeStore.isRtl ? 'حذف' : 'Delete' }}
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>

    <AddressModal
      :open="modalOpen"
      :editing-address="editingAddress"
      @close="modalOpen = false"
      @saved="(list) => (addresses = list)"
    />
  </main>
</template>

<style scoped>
.account-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.account-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 1rem;
  border-bottom: 1px solid #e5e2dc;
  padding-bottom: 1rem;
}

.account-head h1 {
  margin: 0;
  font-size: 1.6rem;
}

.sub {
  margin: 0.3rem 0 0;
  color: #5c554e;
  font-size: 0.9rem;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 1.25rem;
}

@media (max-width: 820px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
}

.card {
  background: #ffffff;
  border: 1px solid #e5e2dc;
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.sec-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.card h2 {
  margin: 0;
  font-size: 1.1rem;
}

.form-col {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.lbl {
  font-size: 0.82rem;
  font-weight: 700;
}

.inp {
  width: 100%;
  padding: 0.65rem 0.85rem;
  border: 1px solid #d4cfc7;
  background: #ffffff;
}

.inp.is-disabled {
  background: #f5f3ef;
  color: #6b645c;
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

.empty-box {
  border: 1px dashed #d4cfc7;
  padding: 2rem 1rem;
  text-align: center;
  color: #5c554e;
}

.addr-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.addr-card {
  border: 1px solid #e5e2dc;
  padding: 0.95rem 1rem;
  background: #fcfbf9;
}

.addr-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.badge-def {
  padding: 0.15rem 0.5rem;
  border: 1px solid #0a0a0a;
  font-size: 0.72rem;
  font-weight: 700;
  background: #ffffff;
}

.addr-line {
  margin: 0.35rem 0 0;
  font-size: 0.88rem;
  color: #333333;
}

.addr-meta {
  margin: 0.25rem 0 0;
  font-size: 0.8rem;
  color: #5c554e;
}

.addr-actions {
  margin-top: 0.6rem;
  display: flex;
  gap: 0.9rem;
}

.link-btn {
  background: none;
  border: none;
  padding: 0;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
  color: #0a0a0a;
}

.link-btn.danger {
  color: #b91c1c;
}

.btn-outline {
  display: inline-block;
  padding: 0.6rem 1.1rem;
  border: 1px solid #0a0a0a;
  background: #ffffff;
  color: #0a0a0a;
  text-decoration: none;
  font-weight: 600;
  cursor: pointer;
}

.btn-solid {
  padding: 0.65rem 1.25rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
