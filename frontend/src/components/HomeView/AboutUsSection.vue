<script setup lang="ts">
import ButtonOne from '@/components/ButtonOne.vue'
</script>

<template>
  <section>
    <article>
      <h1>About Us</h1>
      <h2>Discover Karizma</h2>
      <p>
        At Karizma we always strive to provide our customers with various lightening solutions that
        are modern, elegant, sustainable, and compatible with different lifestyles.
      </p>
      <ButtonOne id="button" :to="{ name: 'products' }">Explore Catalog</ButtonOne>
    </article>
    <div>
      <img src="@/assets/images/karizma_logo.svg" alt="karizma" />
    </div>
  </section>
</template>

<style scoped>
section {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 0 15rem 0 10rem;
  box-sizing: border-box;
}

#button {
  padding-bottom: 0.5rem;
}

div {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 1rem;
  /* Ensure boxes content dont overflow when width is changed*/
  box-sizing: border-box;
  overflow: hidden;
}
img {
  width: 100%; /* Make the image fill its container to reduce internal whitespace */
  height: auto; /* Maintain the image's aspect ratio */
  object-fit: contain;
  border-radius: 2rem;
}
article {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  align-content: flex-start;
  gap: 1rem;
}

@media screen and (min-width: 0px) and (max-width: 768px) {
  section {
    flex-direction: column;
  }
}

.button {
  padding-bottom: 2rem;
  border-radius: 0.6rem;
}
</style>
