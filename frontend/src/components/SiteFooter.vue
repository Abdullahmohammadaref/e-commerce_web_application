<script setup lang="ts">

import {RouterLink} from "vue-router";
</script>

<template>
  <footer>
    <div id="topSection">
      <RouterLink :to="{name : 'home'}">
        <img id="logo" src="@/assets/images/karizma_logo.svg" alt="Karizma">
      </RouterLink>
      <div>
        <h2>Quick Links</h2>
        <ul>
          <li><RouterLink :to="{name : 'home'}">Home</RouterLink></li>
          <li><RouterLink :to="{name : 'categories'}">Categories</RouterLink></li>
          <li><RouterLink :to="{name : 'products'}">Products</RouterLink></li>
          <li><RouterLink :to="{name : 'brands'}">Brands</RouterLink></li>
        </ul>
      </div>
      <div>
        <h2>Contact Details</h2>
        <ul>
          <li>+49 155 6514 7376</li>
          <li>info@karizma.com</li>
          <li>Monday - Friday</li>
          <li>8:00 - 18:00</li>
        </ul>
      </div>
    </div>
    <p>&copy; {{ new Date().getFullYear() }} Karizma. All rights reserved.</p>
  </footer>
</template>

<style scoped>
footer{
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: black;
  gap: 3rem;
  overflow: hidden;
  padding: 2rem;
}
#topSection{
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4rem;
}
#topSection>div{
  display: flex;
  flex-direction: column;
  gap: 2rem;
}
#topSection>div>ul{
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
a{
  text-decoration: none;
  color: inherit;
  font-family: "Arial", sans-serif;
}
img{
  width: 100%;
  height: 10rem;
}
li{
  list-style: none;
}
li:hover{
  color: #01BBF1;
}
@media screen and (min-width: 769px) {
  #topSection{
    flex-direction: row;
    justify-content: space-around;
    align-items: flex-start;
  }
}

</style>
