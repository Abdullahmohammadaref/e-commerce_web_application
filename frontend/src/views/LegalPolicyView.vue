<!--
  @view LegalPolicyView
  @description Bilingual Saudi legal policy center (/policies/:policySlug) covering Return Policy,
  PDPL Privacy Policy, Terms of Service, and 5-Year Warranty & SASO Standards.
-->

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/locale'

const route = useRoute()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()

const slug = computed(() => String(route.params.policySlug || 'returns').toLowerCase())
const returnDays = computed(
  () => Number(catalogStore.storefrontSettings?.paymentSettings?.returnWindowDays ?? 15) || 15,
)

const policies = computed(() => ({
  returns: {
    titleAr: `سياسة الاسترجاع (${returnDays.value} يوماً)`,
    titleEn: `Return Policy (${returnDays.value} Days)`,
    bodyAr: `يحق للعميل طلب استرجاع منتج واحد أو أكثر خلال ${returnDays.value} يوماً من تاريخ الاستلام، متوافقاً مع أنظمة وزارة التجارة في المملكة العربية السعودية.`,
    bodyEn: `Customers may request a return for one or more items within ${returnDays.value} days of delivery, aligned with Saudi Ministry of Commerce regulations.`,
  },
  privacy: {
    titleAr: 'سياسة الخصوصية وحماية البيانات (PDPL)',
    titleEn: 'Privacy Policy (PDPL)',
    bodyAr:
      'نلتزم بحماية بياناتك الشخصية وفق نظام حماية البيانات الشخصية في المملكة العربية السعودية، ولا نشارك بياناتك إلا لإتمام الطلب والشحن والدفع.',
    bodyEn:
      'We protect your personal data under the Saudi Personal Data Protection Law (PDPL) and only use it to fulfill orders, payments, and shipping.',
  },
  terms: {
    titleAr: 'الشروط والأحكام',
    titleEn: 'Terms of Service',
    bodyAr:
      'جميع الأسعار المعروضة بالريال السعودي وتشمل ضريبة القيمة المضافة. تخضع الطلبات لتوفر المخزون وتأكيد الدفع.',
    bodyEn:
      'All prices are shown in SAR and include VAT. Orders are subject to stock availability and payment confirmation.',
  },
  warranty: {
    titleAr: 'ضمان 5 سنوات ومواصفات ساسو (SASO)',
    titleEn: '5-Year Warranty & SASO Standards',
    bodyAr:
      'تخضع منتجات الإنارة المؤهلة لضمان 5 سنوات ضد عيوب التصنيع من تاريخ الاستلام. يمكنك تقديم طلب ضمان مباشرة من صفحة طلبك.',
    bodyEn:
      'Eligible lighting fixtures include a 5-year warranty against manufacturing defects from delivery. Submit a warranty claim directly from your order page.',
  },
}))

const activePolicy = computed(() => {
  const map = policies.value as Record<
    string,
    { titleAr: string; titleEn: string; bodyAr: string; bodyEn: string }
  >
  return map[slug.value] || map.returns!
})
</script>

<template>
  <main class="policy-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <nav class="tabs">
      <RouterLink to="/policies/returns" class="tab" :class="{ active: slug === 'returns' }">
        {{ localeStore.isRtl ? 'الاسترجاع' : 'Returns' }}
      </RouterLink>
      <RouterLink to="/policies/privacy" class="tab" :class="{ active: slug === 'privacy' }">
        {{ localeStore.isRtl ? 'الخصوصية' : 'Privacy' }}
      </RouterLink>
      <RouterLink to="/policies/terms" class="tab" :class="{ active: slug === 'terms' }">
        {{ localeStore.isRtl ? 'الشروط' : 'Terms' }}
      </RouterLink>
      <RouterLink to="/policies/warranty" class="tab" :class="{ active: slug === 'warranty' }">
        {{ localeStore.isRtl ? 'الضمان' : 'Warranty' }}
      </RouterLink>
    </nav>

    <article class="card">
      <h1>{{ localeStore.isRtl ? activePolicy.titleAr : activePolicy.titleEn }}</h1>
      <p>{{ localeStore.isRtl ? activePolicy.bodyAr : activePolicy.bodyEn }}</p>
    </article>
  </main>
</template>

<style scoped>
.policy-page {
  max-width: 860px;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.tab {
  padding: 0.5rem 0.95rem;
  border: 1px solid #d4cfc7;
  background: #ffffff;
  color: #0a0a0a;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}

.tab.active {
  background: #0a0a0a;
  color: #ffffff;
  border-color: #0a0a0a;
}

.card {
  border: 1px solid #e5e2dc;
  background: #ffffff;
  padding: 2rem 1.5rem;
}

h1 {
  margin: 0 0 0.85rem;
  font-size: 1.5rem;
}

p {
  margin: 0;
  font-size: 0.98rem;
  line-height: 1.7;
  color: #333333;
}
</style>
