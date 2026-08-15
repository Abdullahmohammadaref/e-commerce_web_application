<script setup lang="ts">
import ButtonOne from "@/components/ButtonOne.vue";
</script>
<template>
  <Transition name="fade" appear>
    <div id="heroSection">
      <img src="@/assets/images/HomeView/HeroSection/heroImage.png" alt="heroImage">
        <Transition name="transform" appear>
          <article class="heroText">
            <h1>Light Up Your Space</h1>
            <p>Explore a variety of product to transform your space</p>
            <ButtonOne :to="{name : 'categories'}">Explore Catalog</ButtonOne>
          </article>
        </Transition>
    </div>
  </Transition>

</template>
<style scoped>

#heroSection{
  display: flex;
  align-items: center;
  justify-content: center;
  align-content: center;
  position: relative;
  top: 0;
  left: 0;
  right: 0;
  width: 100%;
  height: 83vh;
}

#heroSection > img{
  width: 100%;
  height:100%;
  object-fit: cover;

}

.heroText{
  border-radius: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  position: absolute;
  background-color: hsla(178, 2%, 58%, 0.5);
  //background-color: hsla(220.54, 100%, 21.76%, 0.5);
  top: 50%;
  left: 0;
  padding: 1rem;
  transform: translate(10%, -50%);
  z-index: 2;
}


.heroText > * {
  text-align: center;
}

.heroText > h1 {
  font-size: 2.2rem;
}

.heroText > p {
  font-size: 1.2rem;
}




@media screen and (min-width: 0px) and (max-width: 480px) {
  .heroText{
    width: 70%;
  }
}
@media screen and (min-width: 481px) and (max-width: 768px) {
  .heroText{
    width: 60%;
  }
}
@media screen and (min-width: 769px) and (max-width: 1280px) {
  .heroText{
    width: 50%;
  }
}
@media screen and (min-width: 1280px) {
  .heroText{
    width: 40%;
  }
}
.fade-enter-active{
  transition: opacity 0.9s ease-in-out;
}
.fade-enter-from{
  opacity: 0;
}

.transform-enter-active{
  transition: all 0.8s ease-in-out;
}
.transform-enter-from{
  transform: translate(10%, -100%);
  opacity: 0;
}
</style>
