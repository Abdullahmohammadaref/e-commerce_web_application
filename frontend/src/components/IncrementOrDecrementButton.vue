<script setup lang="ts"></script>

<template>
  <button class="button" type="button">
    <slot />
  </button>
</template>

<style scoped>
.button {
  background-color: #01bbf1;
  padding: 0 1rem;
  border-radius: 5rem;
  color: black;
  transition: all 0.2s ease-in-out;
  height: 1.9rem;
  text-align: center;
  font-weight: bold;
  font-size: 1rem;
  overflow: hidden;
  border: none;
  display: inline-block;
}

.button:hover {
  background-color: #018cda;
  transform: translateY(-0.1rem);
}
</style>
