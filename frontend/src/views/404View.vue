<script setup lang="ts">
import ButtonOne from '@/components/ButtonOne.vue'
</script>
<template>
  <div>
    <h1>404</h1>
    <ButtonOne class="button" :to="{ name: 'home' }"> Back to home page</ButtonOne>
  </div>
</template>

<style scoped>
div {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 50vh;
  gap: 1rem;
}
h1 {
  font-weight: bold;
  color: #01bbf1;
  font-size: 10rem;
}

.button {
  width: 15rem;
}
</style>
