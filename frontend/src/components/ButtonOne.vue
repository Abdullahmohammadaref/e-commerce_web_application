<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps({
  to: {
    type: [String, Object],
    required: false,
  },
  type: {
    type: String,
    required: false,
  },
})
</script>

<template>
  <RouterLink v-if="to" :to="to" class="button">
    <slot />
  </RouterLink>
  <button v-else class="button" :type="type">
    <slot />
  </button>
</template>

<style scoped>
.button {
  text-decoration: none;
  background-color: #01bbf1;
  font-weight: bold;
  font-style: italic;
  padding: 0.5rem 1rem;
  border-radius: 1rem;
  color: black;
  transition: all 0.2s ease-in-out;
  height: 2rem;
  text-align: center;
  font-size: 1.5rem;
  overflow: hidden;
  border: none;
  display: inline-block;
}

.button:hover {
  background-color: #018cda;
  transform: translateY(-0.1rem);
  box-shadow: 0 7px 20px hsla(201.57, 99.09%, 42.94%, 0.6);
}
</style>
