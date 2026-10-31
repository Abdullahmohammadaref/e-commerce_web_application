<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useAuthenticatedStore } from '@/stores/authenticatedStore'
import ButtonOne from '@/components/ButtonOne.vue'

const authenticatedStore = useAuthenticatedStore()

const cart = useCartStore()

const router = useRouter()

const product = ref(null)
const route = useRoute()

// fetch product when page is first loaded. If product not fount then rout to 404 page
onMounted(async () => {
  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/${route.params.productId}`,
    { method: 'GET' },
  )
  if (!response.ok) {
    await router.push({ name: '404' })
    return
  }
  product.value = await response.json()
})
// presents user an alert if he tries accessing this page without being authenticated
function loginRequiredAlert() {
  router.push({ name: 'login' })
  alert('login required')
}
// handles adding product to cartStore
function addToCart() {
  cart.addItem(product.value)
  router.push({ name: 'cart' })
}

// construct url for image stored in backend
function getImage(imageUrl) {
  return `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}${imageUrl}`
}
</script>

<template>
  <section v-if="product">
    <div>
      <img v-if="product.image" :src="getImage(product.image)" :alt="product.name" />
      <img v-else src="../assets/images/no-image.svg" :alt="product.name" />
    </div>
    <article>
      <ButtonOne
        v-if="authenticatedStore.user && authenticatedStore.user.isAdmin"
        :to="{ name: 'productAdmin', params: { productId: route.params.productId } }"
        >Edit Product</ButtonOne
      >
      <h1>{{ product.name }}</h1>
      <h2>€{{ product.price.toFixed(2) }}</h2>
      <p>
        Category:
        <RouterLink
          class="link"
          :to="{ name: 'category-products', params: { categoryId: product.category._id } }"
          >{{ product.category.name }}</RouterLink
        >
      </p>
      <p>
        Brand:
        <RouterLink
          class="link"
          :to="{ name: 'brand-products', params: { brandId: product.brand._id } }"
          >{{ product.brand.name }}</RouterLink
        >
      </p>
      <p>{{ product.description }}</p>

      <ButtonOne
        class="addToCartButton"
        v-if="product.stock > 0 && authenticatedStore.user"
        @click="addToCart"
        :type="'button'"
        >Add to cart</ButtonOne
      >
      <ButtonOne
        class="addToCartButton"
        v-if="!authenticatedStore.user"
        @click="loginRequiredAlert()"
        :type="'button'"
        >Add to cart</ButtonOne
      >

      <p v-if="product.stock > 0">{{ product.stock }} left in stock</p>
      <p v-else>Out of stock</p>
    </article>
  </section>
</template>

<style scoped>
section {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 75vh;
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
  width: 75%;
  height: 50%;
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
.link {
  text-decoration: none;
  color: white;
  font-family: 'Arial', sans-serif;
}
.link:hover {
  color: #01bbf1;
}
.addToCartButton {
  padding-bottom: 2rem;
}
</style>
