<!--
  @view 404View
  @description Sharp 0px storefront 404 recovery view with quick catalog links and Return Home button.
-->

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'

const localeStore = useLocaleStore()
</script>

<template>
  <main class="not-found" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="box">
      <div class="code mono">404</div>
      <h1>
        {{ localeStore.isRtl ? 'هذه المساحة غير مضاءة حالياً' : 'This Space is Currently Unlit' }}
      </h1>
      <p>
        {{
          localeStore.isRtl
            ? 'الصفحة التي تبحث عنها غير موجودة أو تم نقلها.'
            : 'The page you are looking for does not exist or has been moved.'
        }}
      </p>
      <div class="links">
        <RouterLink to="/" class="btn-solid">
          {{ localeStore.isRtl ? 'العودة للرئيسية' : 'Return Home' }}
        </RouterLink>
        <RouterLink to="/catalogue" class="btn-outline">
          {{ localeStore.isRtl ? 'تصفح الإضاءة' : 'Browse Lighting' }}
        </RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
.not-found {
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.25rem;
}

.box {
  max-width: 560px;
  width: 100%;
  border: 1px solid #0a0a0a;
  background: #ffffff;
  padding: 2.5rem 2rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.code {
  font-size: 3rem;
  font-weight: 700;
  color: #0a0a0a;
  letter-spacing: 0.1em;
}

h1 {
  margin: 0;
  font-size: 1.45rem;
}

p {
  margin: 0;
  color: #5c554e;
  font-size: 0.95rem;
}

.links {
  margin-top: 0.5rem;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.btn-solid {
  padding: 0.65rem 1.25rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
}

.btn-outline {
  padding: 0.65rem 1.25rem;
  border: 1px solid #0a0a0a;
  background: #ffffff;
  color: #0a0a0a;
  text-decoration: none;
  font-weight: 600;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
