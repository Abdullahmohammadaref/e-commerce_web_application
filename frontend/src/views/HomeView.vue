<script setup lang="ts">
import Hero from '@/components/HomeView/HeroSection.vue'
import CarouselSection from '@/components/HomeView/CarouselSection.vue'
import PhotosSection from '@/components/HomeView/PhotosSection.vue'
import ValuesSection from '@/components/HomeView/ValuesSection.vue'
import AboutUsSection from '@/components/HomeView/AboutUsSection.vue'
</script>

<template>
  <Hero />
  <CarouselSection contentType="category" title="Categories" />
  <div class="secondaryBackgroundColor">
    <AboutUsSection />
    <CarouselSection contentType="product" title="Top Sellers" />
  </div>
  <CarouselSection contentType="brand" title="Brands" />
  <div class="secondaryBackgroundColor">
    <PhotosSection class="secondaryBackgroundColor" />
  </div>
  <ValuesSection />
</template>

<style scoped>
.secondaryBackgroundColor {
  background: #1e293b;
}
</style>
