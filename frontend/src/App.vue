<script setup lang="ts">
import { RouterView } from 'vue-router'
import { ref } from 'vue'

import NavBar from '@/components/NavBar.vue'
import SideBar from "@/components/SideBar.vue";
import SiteFooter from "@/components/SiteFooter.vue";

const isSidebarShown = ref(false)
const toggleSidebar = () => {
  isSidebarShown.value = !isSidebarShown.value;
}

</script>

<template>
  <div id="appContainer">
    <NavBar @toggleSidebar="toggleSidebar" :isShown="isSidebarShown"/>
    <main>
      <SideBar @closeSidebar="toggleSidebar" :isShown="isSidebarShown"/>
      <RouterView/>
    </main>
    <SiteFooter/>
  </div>
</template>

<style scoped>
#appContainer {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  }
main {
  position: relative;
  flex-grow: 1;
}
</style>
