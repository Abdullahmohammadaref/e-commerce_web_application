<script setup lang="ts">

defineProps({
  imgSrc: {
    type: String,
    required: true,
  },
  imgAlt: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: false,
  },
  subtitle: {
    type: String,
    required: false,
  }
})

</script>

<template>
  <article>
    <img :src="imgSrc" :alt="imgAlt">
    <div class="infoWrapper">
      <h2>{{title}}</h2>
      <p>{{subtitle}}</p>
    </div>
  </article>
</template>

<style scoped>
article {
  margin-top: 3rem;
  height: 40rem;
  width: 100%;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease-in-out;
  border-radius: 2rem;
}
article:hover{
  /*border-radius: 1rem;*/
}
img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.3s ease-in-out;
  border-radius: 2rem;
}
article:hover img{
  border-radius: 3rem;
  transform: scale(1.05);
}







.infoWrapper {
  position: absolute;
  bottom: 0;
  right: 0;
  left: 0;
  padding: 2rem;
  background: linear-gradient(to top, hsla(178, 2%, 58%, 0.8) , hsla(178, 2%, 58%, 0) );
  transform: translateY(100%);
  transition: all 0.3s ease-in-out;
}

article:hover .infoWrapper {
  transform: translateY(0);
}


</style>
