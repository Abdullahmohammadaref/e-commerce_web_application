<script setup lang="ts">
import ValueCard from '@/components/HomeView/ValueCard.vue'
</script>

<template>
  <section>
    <ValueCard
      title="Innovative"
      description="Integrate our products with your ecosystem for more control and smarter home experience"
    />
    <ValueCard
      title="Reliable"
      description="Built with high quality materials and tested to ensure higher product life expectancy"
    />
    <ValueCard
      title="Sustainable"
      description="Worry less about your carbon footprint and enjoy lower electricity bills"
    />
  </section>
</template>

<style scoped>
h2 {
  padding: 2rem;
  text-align: center;
}
section {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  justify-content: center;
  align-content: center;
  gap: 1rem;
  margin: 3rem 4rem;
}

@media screen and (min-width: 0px) and (max-width: 768px) {
  section {
    flex-direction: column;
  }
}
</style>
