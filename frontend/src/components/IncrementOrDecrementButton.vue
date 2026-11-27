<!--
  @component IncrementOrDecrementButton
  @description Tactile 90-degree square stepper control button used in PDP, CartDrawer, and CartView.
-->

<script setup lang="ts">
defineProps<{
  disabled?: boolean
  ariaLabel?: string
}>()
</script>

<template>
  <button class="qty-stepper-btn" type="button" :disabled="disabled" :aria-label="ariaLabel">
    <slot />
  </button>
</template>

<style scoped>
.qty-stepper-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.25rem;
  height: 2.25rem;
  padding: 0 0.5rem;
  background-color: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-family: var(--kz-font-mono, monospace);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
  user-select: none;
}

.qty-stepper-btn:hover:not(:disabled) {
  background-color: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border-color: var(--kz-obsidian, #0a0a0a);
}

.qty-stepper-btn:focus-visible {
  outline: 2px solid var(--kz-gold, #c5a059);
  outline-offset: -2px;
}

.qty-stepper-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background-color: var(--kz-surface-stone, #f5f3ef);
}
</style>
