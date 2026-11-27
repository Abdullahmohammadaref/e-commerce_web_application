<!--
  @view CheckoutPlaceholderView
  @description Temporary Phase 04 checkout placeholder displaying cart summary preview
  before Phase 05 Moyasar / SPL checkout implementation.
-->

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useLocaleStore } from '@/stores/locale'

const cartStore = useCartStore()
const localeStore = useLocaleStore()
</script>

<template>
  <section class="checkout-placeholder-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="placeholder-card">
      <p class="eyebrow">KARIZMA MIDDLE EAST • PHASE 05</p>
      <h1 class="heading">
        {{
          localeStore.isRtl
            ? 'بوابة الدفع وإتمام الطلب قريباً'
            : 'Checkout & KSA Payment Gateway — Coming Soon'
        }}
      </h1>
      <p class="description">
        {{
          localeStore.isRtl
            ? 'سلة مشترياتك محفوظة وجاهزة. سيتم تفعيل صفحة إتمام الطلب والعنوان الوطني والدفع الإلكتروني عبر مدى وApple Pay وتابي في المرحلة القادمة.'
            : 'Your shopping bag is safely stored and validated against active warehouse stock. National Address (SPL), Mada, Apple Pay, and Tabby checkout will launch in Phase 05.'
        }}
      </p>

      <div v-if="!cartStore.isEmpty" class="summary-preview">
        <div class="preview-row">
          <span>{{ localeStore.dict.cart.orderSummary }}</span>
          <strong class="mono"
            >{{ cartStore.totalItems }} {{ localeStore.dict.cart.itemsCount }}</strong
          >
        </div>
        <div class="preview-row">
          <span
            >{{ localeStore.dict.cart.totalLabel }} ({{
              localeStore.dict.cart.allTaxesIncluded
            }})</span
          >
          <strong class="mono">{{ cartStore.grandTotal.toFixed(2) }} ⃁</strong>
        </div>
      </div>

      <div class="actions">
        <RouterLink to="/cart" class="btn-primary">
          {{ localeStore.dict.cart.viewFullCart }}
        </RouterLink>
        <RouterLink to="/products" class="btn-secondary">
          {{ localeStore.dict.cart.continueShopping }}
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.checkout-placeholder-page {
  min-height: 65vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.25rem;
  background: var(--kz-canvas-bg, #faf9f6);
}

.placeholder-card {
  width: min(640px, 100%);
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  padding: 2.5rem 2rem;
}

.eyebrow {
  margin: 0 0 0.75rem;
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  color: var(--kz-gold-hover, #b08d47);
}

.heading {
  margin: 0 0 1rem;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.75rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121212);
}

.description {
  margin: 0 0 1.5rem;
  font-size: 0.96rem;
  line-height: 1.6;
  color: var(--kz-text-secondary, #555555);
}

.summary-preview {
  padding: 1rem 1.25rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  margin-bottom: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.preview-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.92rem;
}

.mono {
  font-family: var(--kz-font-mono, monospace);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.btn-primary,
.btn-secondary {
  border-radius: 0px !important;
  padding: 0.85rem 1.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-primary {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.btn-primary:hover {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.btn-secondary {
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}
</style>
