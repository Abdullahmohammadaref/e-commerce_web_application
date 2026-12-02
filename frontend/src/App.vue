<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import { useCatalogStore } from '@/stores/catalogStore'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'

import AnnouncementBar from '@/components/AnnouncementBar.vue'
import NavBar from '@/components/NavBar.vue'
import SideBar from '@/components/SideBar.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import CartDrawer from '@/components/cart/CartDrawer.vue'
import WishlistDrawer from '@/components/wishlist/WishlistDrawer.vue'
import ShareModal from '@/components/wishlist/ShareModal.vue'
import ToastNotification from '@/components/ui/ToastNotification.vue'

const route = useRoute()
const localeStore = useLocaleStore()
const catalogStore = useCatalogStore()
const authStore = useAuthStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

const isSidebarShown = ref(false)

const toggleSidebar = () => {
  isSidebarShown.value = !isSidebarShown.value
}

const isAdminRoute = computed(() => Boolean(route.path && route.path.startsWith('/admin')))
const isAuthRoute = computed(() => {
  const p = route.path || ''
  return p === '/login' || p === '/register'
})
// Phase 05: the checkout is enclosed (no store navigation) and invoices print without the shell
const isCheckoutRoute = computed(() => {
  const p = route.path || ''
  return p === '/checkout' || p.startsWith('/checkout/') || /^\/orders\/[^/]+\/invoice$/.test(p)
})
const isMinimalLayout = computed(
  () => isAdminRoute.value || isAuthRoute.value || isCheckoutRoute.value,
)

onMounted(() => {
  if (!catalogStore.storefrontSettings) {
    const isPreview = route.query.preview === 'true' && authStore.isStaff
    catalogStore.fetchStorefrontSettings(isPreview)
  }
  cartStore.initCart()
  wishlistStore.initWishlist()
})

watch(
  () => authStore.token,
  (newToken, oldToken) => {
    if (newToken && !oldToken) {
      cartStore.syncCart()
      wishlistStore.syncWishlist()
    } else if (!newToken && oldToken) {
      cartStore.reset()
      wishlistStore.fetchWishlist()
    }
  },
)
</script>

<template>
  <div id="appContainer" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <AnnouncementBar v-if="!isMinimalLayout" />
    <NavBar v-if="!isMinimalLayout" @toggleSidebar="toggleSidebar" :isShown="isSidebarShown" />
    <SideBar v-if="!isMinimalLayout" @closeSidebar="toggleSidebar" :isShown="isSidebarShown" />
    <main id="main-content" :class="{ 'admin-mode': isAdminRoute, 'auth-mode': isAuthRoute }">
      <RouterView :key="$route.path" />
    </main>
    <SiteFooter v-if="!isMinimalLayout" />
    <CartDrawer />
    <WishlistDrawer />
    <ShareModal />
    <ToastNotification />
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

#main-content.admin-mode {
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
}
</style>
