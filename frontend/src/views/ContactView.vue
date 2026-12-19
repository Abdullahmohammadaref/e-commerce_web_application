<!--
  @view ContactView
  @description Store contact and support inquiry page (/contact) reading live phone, WhatsApp,
  email, and working hours from catalogStore.supportContact with optional file attachment upload.
-->

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/locale'

const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const support = computed(() => catalogStore.storefrontSettings?.supportContact || {})
const business = computed(() => catalogStore.storefrontSettings?.businessInfo || {})

const name = ref('')
const email = ref('')
const phone = ref('')
const subject = ref('')
const message = ref('')
const attachment = ref<File | null>(null)
const submitting = ref(false)
const successMsg = ref('')
const errorMsg = ref('')

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  attachment.value = input.files?.[0] || null
}

async function handleSubmit() {
  submitting.value = true
  successMsg.value = ''
  errorMsg.value = ''
  try {
    const fd = new FormData()
    fd.append('name', name.value.trim())
    fd.append('email', email.value.trim())
    fd.append('phone', phone.value.trim())
    fd.append('subject', subject.value.trim())
    fd.append('message', message.value.trim())
    if (attachment.value) fd.append('attachment', attachment.value)

    const res = await fetch(`${API_BASE}/api/inquiries`, {
      method: 'POST',
      body: fd,
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Failed to send message')
    successMsg.value = localeStore.isRtl
      ? 'تم إرسال رسالتك بنجاح. سيتواصل معك فريقنا قريباً.'
      : 'Your message has been sent. Our team will get back to you soon.'
    name.value = ''
    email.value = ''
    phone.value = ''
    subject.value = ''
    message.value = ''
    attachment.value = null
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Submission failed'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="contact-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <header class="head">
      <h1>{{ localeStore.isRtl ? 'تواصل معنا' : 'Contact Us' }}</h1>
      <p class="sub">
        {{
          localeStore.isRtl
            ? 'يسعدنا مساعدتك في استفسارات المنتجات والطلبات والضمان.'
            : 'We are happy to help with product questions, orders, and warranty support.'
        }}
      </p>
    </header>

    <div class="grid-2">
      <section class="card">
        <h2>{{ localeStore.isRtl ? 'بيانات الفرع والتواصل' : 'Store & Contact Info' }}</h2>
        <div v-if="business.legalName?.en || business.legalName?.ar" class="info-row">
          <strong>{{ localeStore.isRtl ? 'المتجر:' : 'Store:' }}</strong>
          <span>{{ localeStore.isRtl ? business.legalName?.ar : business.legalName?.en }}</span>
        </div>
        <div v-if="support.phone" class="info-row">
          <strong>{{ localeStore.isRtl ? 'الهاتف:' : 'Phone:' }}</strong>
          <a :href="`tel:${support.phone}`" class="mono">{{ support.phone }}</a>
        </div>
        <div v-if="support.whatsapp" class="info-row">
          <strong>{{ localeStore.isRtl ? 'واتساب:' : 'WhatsApp:' }}</strong>
          <a
            :href="`https://wa.me/${support.whatsapp.replace(/\D/g, '')}`"
            target="_blank"
            rel="noopener noreferrer"
            class="mono"
          >
            {{ support.whatsapp }}
          </a>
        </div>
        <div v-if="support.email" class="info-row">
          <strong>{{ localeStore.isRtl ? 'البريد:' : 'Email:' }}</strong>
          <a :href="`mailto:${support.email}`" class="mono">{{ support.email }}</a>
        </div>
        <div v-if="!support.phone && !support.whatsapp && !support.email" class="sub">
          {{
            localeStore.isRtl
              ? 'يمكنك مراسلتنا مباشرة عبر النموذج المجاور.'
              : 'Reach out directly using the message form.'
          }}
        </div>
      </section>

      <section class="card">
        <h2>{{ localeStore.isRtl ? 'أرسل لنا رسالة' : 'Send a Message' }}</h2>
        <div v-if="successMsg" class="alert ok">{{ successMsg }}</div>
        <div v-if="errorMsg" class="alert err">{{ errorMsg }}</div>

        <form class="form-col" @submit.prevent="handleSubmit">
          <label class="lbl">{{ localeStore.isRtl ? 'الاسم' : 'Name' }}</label>
          <input v-model="name" type="text" required class="inp" />

          <label class="lbl">{{ localeStore.isRtl ? 'البريد الإلكتروني' : 'Email' }}</label>
          <input v-model="email" type="email" required class="inp" />

          <label class="lbl">{{
            localeStore.isRtl ? 'رقم الجوال (اختياري)' : 'Phone (optional)'
          }}</label>
          <input v-model="phone" type="tel" class="inp mono" />

          <label class="lbl">{{ localeStore.isRtl ? 'الموضوع' : 'Subject' }}</label>
          <input v-model="subject" type="text" required class="inp" />

          <label class="lbl">{{ localeStore.isRtl ? 'الرسالة' : 'Message' }}</label>
          <textarea v-model="message" rows="4" required class="inp"></textarea>

          <label class="lbl">
            {{
              localeStore.isRtl
                ? 'مرفق (اختياري، حتى 25 ميجابايت)'
                : 'Attachment (optional, up to 25MB)'
            }}
          </label>
          <input type="file" class="inp" @change="onFileChange" />

          <button type="submit" class="btn-solid" :disabled="submitting">
            {{ submitting ? '...' : localeStore.isRtl ? 'إرسال' : 'Send Message' }}
          </button>
        </form>
      </section>
    </div>
  </main>
</template>

<style scoped>
.contact-page {
  max-width: 1080px;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.head {
  border-bottom: 1px solid #e5e2dc;
  padding-bottom: 1rem;
}

h1 {
  margin: 0;
  font-size: 1.6rem;
}

.sub {
  margin: 0.3rem 0 0;
  color: #5c554e;
  font-size: 0.92rem;
}

.grid-2 {
  display: grid;
  grid-template-columns: 0.9fr 1.2fr;
  gap: 1.25rem;
}

@media (max-width: 820px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
}

.card {
  border: 1px solid #e5e2dc;
  background: #ffffff;
  padding: 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.card h2 {
  margin: 0;
  font-size: 1.1rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid #f0ede7;
  padding-bottom: 0.5rem;
  font-size: 0.9rem;
}

.info-row a {
  color: #0a0a0a;
  text-decoration: underline;
}

.form-col {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.lbl {
  font-size: 0.82rem;
  font-weight: 700;
}

.inp {
  width: 100%;
  padding: 0.6rem 0.8rem;
  border: 1px solid #d4cfc7;
  background: #ffffff;
}

.alert {
  padding: 0.75rem 1rem;
  border: 1px solid;
  font-size: 0.9rem;
}

.alert.ok {
  border-color: #15803d;
  background: #f0fdf4;
  color: #166534;
}

.alert.err {
  border-color: #b91c1c;
  background: #fef2f2;
  color: #991b1b;
}

.btn-solid {
  margin-top: 0.4rem;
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
