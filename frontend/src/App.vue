<script setup lang="ts">
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'

import AnnouncementBar from '@/components/AnnouncementBar.vue'
import NavBar from '@/components/NavBar.vue'
import SideBar from '@/components/SideBar.vue'
import SiteFooter from '@/components/SiteFooter.vue'

const localeStore = useLocaleStore()

const isSidebarShown = ref(false)

const toggleSidebar = () => {
  isSidebarShown.value = !isSidebarShown.value
}
</script>

<template>
  <div id="appContainer" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <AnnouncementBar />
    <NavBar @toggleSidebar="toggleSidebar" :isShown="isSidebarShown" />
    <SideBar @closeSidebar="toggleSidebar" :isShown="isSidebarShown" />
    <main id="main-content">
      <RouterView />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
#appContainer {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: var(--kz-canvas-bg, #fcfbf9);
  color: var(--kz-text-primary, #121110);
}

#main-content {
  position: relative;
  flex-grow: 1;
}
</style>
