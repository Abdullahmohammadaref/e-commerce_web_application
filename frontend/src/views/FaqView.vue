<!--
  @view FaqView
  @description Interactive bilingual FAQ & Help Center (/faq) with live search that auto-expands
  matching accordions and links to WhatsApp support from catalogStore.supportContact.
-->

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/locale'

const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()

const query = ref('')
const openIds = ref<Record<string, boolean>>({})

const returnDays = computed(
  () => Number(catalogStore.storefrontSettings?.paymentSettings?.returnWindowDays ?? 15) || 15,
)

const whatsapp = computed(() => catalogStore.storefrontSettings?.supportContact?.whatsapp || '')

const items = computed(() => [
  {
    id: 'return',
    qAr: `ما هي سياسة الاسترجاع (${returnDays.value} يوماً)؟`,
    qEn: `What is your ${returnDays.value}-day return policy?`,
    aAr: `يمكنك طلب استرجاع منتج واحد أو أكثر خلال ${returnDays.value} يوماً من تاريخ الاستلام من صفحة تفاصيل الطلب.`,
    aEn: `You can request a return for one or more items within ${returnDays.value} days of delivery directly from your order details page.`,
  },
  {
    id: 'warranty',
    qAr: 'كيف أستخدم ضمان الـ 5 سنوات؟',
    qEn: 'How do I claim the 5-year warranty?',
    aAr: 'الضمان متاح لمدة 5 سنوات من تاريخ الاستلام لعيوب التصنيع والأعطال. افتح طلبك واختر "ضمان 5 سنوات".',
    aEn: 'Our 5-year warranty covers manufacturing defects and failures from delivery. Open your order and choose "5-Year Warranty".',
  },
  {
    id: 'cutout',
    qAr: 'كيف أختار قطر الفتحة (Cutout) المناسب للسقف؟',
    qEn: 'How do I pick the right ceiling cutout size?',
    aAr: 'قِس قطر الفتحة الموجودة في السقف بالمليمتر وطابقه مع مواصفات المنتج (مثل 75mm) قبل الطلب.',
    aEn: 'Measure your existing ceiling hole in millimeters and match it to the cutout spec listed on the product page (for example 75mm).',
  },
  {
    id: 'delivery',
    qAr: 'هل يتوفر الاستلام من الفرع والتوصيل داخل المملكة؟',
    qEn: 'Do you offer store pickup and delivery across Saudi Arabia?',
    aAr: 'نعم، يمكنك اختيار التوصيل لباب منزلك أو الاستلام المجاني من الفرع أثناء إتمام الطلب.',
    aEn: 'Yes. You can choose home delivery or free store pickup during checkout.',
  },
  {
    id: 'guest',
    qAr: 'هل أحتاج لإنشاء حساب للشراء؟',
    qEn: 'Do I need an account to place an order?',
    aAr: 'لا، يمكنك الشراء كزائر والدفع مباشرة، ثم إنشاء كلمة مرور لاحقاً إذا رغبت.',
    aEn: 'No. Guest checkout is supported, and you can optionally set a password after your order.',
  },
])

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return items.value
  return items.value.filter(
    (i) =>
      i.qAr.toLowerCase().includes(q) ||
      i.qEn.toLowerCase().includes(q) ||
      i.aAr.toLowerCase().includes(q) ||
      i.aEn.toLowerCase().includes(q),
  )
})

function isExpanded(id: string): boolean {
  if (query.value.trim()) return true
  return Boolean(openIds.value[id])
}

function toggle(id: string) {
  openIds.value[id] = !openIds.value[id]
}
</script>

<template>
  <main class="faq-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <header class="head">
      <h1>{{ localeStore.isRtl ? 'الأسئلة الشائعة' : 'Frequently Asked Questions' }}</h1>
      <input
        v-model="query"
        type="search"
        class="search-inp"
        :placeholder="
          localeStore.isRtl
            ? 'ابحث في الأسئلة (مثال: قطر الفتحة، الاسترجاع)...'
            : 'Search help topics (e.g. cutout, return)...'
        "
      />
    </header>

    <div class="list">
      <article v-for="item in filtered" :key="item.id" class="faq-item">
        <button type="button" class="faq-q" @click="toggle(item.id)">
          <span>{{ localeStore.isRtl ? item.qAr : item.qEn }}</span>
          <span class="mono">{{ isExpanded(item.id) ? '−' : '+' }}</span>
        </button>
        <div v-if="isExpanded(item.id)" class="faq-a">
          {{ localeStore.isRtl ? item.aAr : item.aEn }}
        </div>
      </article>
      <div v-if="filtered.length === 0" class="empty">
        {{ localeStore.isRtl ? 'لا توجد نتائج مطابقة.' : 'No matching questions found.' }}
      </div>
    </div>

    <div class="help-bar">
      <span>{{ localeStore.isRtl ? 'لم تجد إجابتك؟' : 'Still need help?' }}</span>
      <div class="help-actions">
        <a
          v-if="whatsapp"
          :href="`https://wa.me/${whatsapp.replace(/\D/g, '')}`"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-outline"
        >
          {{ localeStore.isRtl ? 'واتساب خدمة العملاء ↗' : 'WhatsApp Support ↗' }}
        </a>
        <RouterLink to="/contact" class="btn-solid">
          {{ localeStore.isRtl ? 'تواصل معنا' : 'Contact Us' }}
        </RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
.faq-page {
  max-width: 860px;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.head {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

h1 {
  margin: 0;
  font-size: 1.6rem;
}

.search-inp {
  width: 100%;
  padding: 0.75rem 0.95rem;
  border: 1px solid #0a0a0a;
  background: #ffffff;
  font-size: 0.95rem;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.faq-item {
  border: 1px solid #e5e2dc;
  background: #ffffff;
}

.faq-q {
  width: 100%;
  padding: 1rem 1.15rem;
  background: none;
  border: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  text-align: start;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  color: #0a0a0a;
}

.faq-a {
  padding: 0 1.15rem 1.1rem;
  color: #44403c;
  font-size: 0.9rem;
  line-height: 1.55;
  border-top: 1px solid #f0ede7;
  padding-top: 0.8rem;
}

.empty {
  padding: 1.5rem;
  text-align: center;
  border: 1px dashed #d4cfc7;
  color: #5c554e;
}

.help-bar {
  border: 1px solid #e5e2dc;
  background: #fcfbf9;
  padding: 1.1rem 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.help-actions {
  display: flex;
  gap: 0.6rem;
}

.btn-outline {
  padding: 0.55rem 1rem;
  border: 1px solid #0a0a0a;
  background: #ffffff;
  color: #0a0a0a;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}

.btn-solid {
  padding: 0.55rem 1.05rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #ffffff;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
