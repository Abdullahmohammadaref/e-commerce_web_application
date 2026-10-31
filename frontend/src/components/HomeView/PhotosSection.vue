<script setup lang="ts">
import PhotoCard from '@/components/HomeView/PhotoCard.vue'

import imgSrc1 from '@/assets/images/HomeView/PhotosSection/image1.png'
import imgSrc2 from '@/assets/images/HomeView/PhotosSection/image2.png'
const imgAlt1 = 'photo1'
const imgAlt2 = 'photo2'
const title1 = 'Brighter life with Karizma'
const subtitle1 = 'Diverse lighting solutions to fit your space needs'
const title2 = 'Lightening from Karizma'
const subtitle2 = 'Perfect Lighting in every corner of your home'
</script>

<template>
  <section>
    <PhotoCard :imgSrc="imgSrc1" :imgAlt="imgAlt1" :title="title1" :subtitle="subtitle1" />
    <PhotoCard :imgSrc="imgSrc2" :imgAlt="imgAlt2" :title="title2" :subtitle="subtitle2" />
  </section>
</template>

<style scoped>
h2 {
  padding: 2rem;
  text-align: center;
}
section {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  align-content: center;
  gap: 2rem;
  margin: 0 4rem;
  padding-bottom: 2rem;
}
</style>
