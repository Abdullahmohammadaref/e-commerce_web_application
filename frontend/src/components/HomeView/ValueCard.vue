<script setup lang="ts">
defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <article>
    <h3>{{ title }}</h3>
    <p>{{ description }}</p>
  </article>
</template>

<style scoped>
article {
  background-color: #1e293b;
  flex: 1;
  min-width: 0;
  padding: 3rem;
  border-radius: 2rem;
  box-shadow: 0 1px 6px hsla(0, 0%, 0%, 0.3);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

p {
  overflow-wrap: break-word;
}
</style>
