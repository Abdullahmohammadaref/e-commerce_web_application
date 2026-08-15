<script setup lang="ts">

import {RouterLink} from "vue-router";

defineProps({
  isShown: {
    type: Boolean,
    required: true,
  },
});

</script>

<template>
  <div id="sideBar-overlay" :class="{ 'isShown': isShown }">
    <div id="sideBar-background" @click="$emit('closeSidebar')"></div>
    <nav id="sideBar" >
      <ul id="sidebar-content">
        <li>
          <RouterLink :to="{name : 'home'}">Home</RouterLink>
        </li>
        <li>
          <RouterLink :to="{name : 'categories'}">Categories</RouterLink>
        </li>
        <li>
          <RouterLink :to="{name : 'products'}">Products</RouterLink>
        </li>
        <li>
          <RouterLink :to="{name : 'brands'}">Brands</RouterLink>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
#sideBar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  pointer-events: none;
  visibility: hidden;
}

#sideBar-overlay.isShown {
  pointer-events: auto;
  visibility: visible;
}

#sideBar-overlay.isShown #sideBar{
  opacity: 1;
  transform: translateX(0);
}

#sideBar-background {

  background-color: black;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.2s ease-in-out, visibility 0.2s, color 0.2s ease-in-out;

}

#sideBar-overlay.isShown #sideBar-background {
  opacity: 0.6;
}


#sideBar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background-color: #0f172a;

  opacity: 0;
  transform: translateX(-100%);
  transition: transform 0.2s ease-in-out, opacity 0.2s ease-in-out , visibility 0.2s;

}
@media screen and (min-width: 0px) and (max-width: 480px) {
  #sideBar {
    width: 10rem;
  }
  #sidebar-content{
    margin-left: 2rem;
  }
}
@media screen and (min-width: 481px) and (max-width: 768px) {
  #sideBar {
    width: 11rem;
  }
  #sidebar-content{
    margin-left: 2rem;
  }
}
@media screen and (min-width: 769px) and (max-width: 1280px) {
  #sideBar {
    width: 17rem;
  }
  #sidebar-content{
    margin-left: 3rem;
  }
}
@media screen and (min-width: 1280px) {
  #sideBar {
    width: 25rem;
  }
  #sidebar-content{
    margin-left: 4rem;
  }
}

#sidebar-content{
  list-style: none;
  display: flex;
  flex-direction: column;
  margin-top: 3rem;
  align-content: space-evenly;
  gap: 1rem;
}

#sidebar-content > li > a{
  text-decoration: none;
  color: white;
  font-family: "Arial", sans-serif;
  font-size: 1.2rem;
  font-weight: bold;
  text-align: center;
  transition: color 0.2s ease-in-out;
}

#sidebar-content > li > a:hover {
  color: #01BBF1;
}
</style>
