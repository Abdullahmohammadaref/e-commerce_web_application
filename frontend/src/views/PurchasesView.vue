<script setup lang="ts">
import {ref, onMounted, computed} from "vue";
import { useAuthenticatedStore } from '@/stores/authenticatedStore'
import { RouterLink } from "vue-router";

const authenticatedStore = useAuthenticatedStore()

const purchases = ref([])

// fetch user purchases when page is first loaded
onMounted(async () => {
  const response = await fetch(`${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/purchase/read-purchases/${authenticatedStore.user._id}`, {method: 'GET'});
  purchases.value = await response.json();
})

// compute the total price for each purchase
const computedPurchases = computed(() =>{
  return purchases.value.map((purchase) => {
    let total = 0
    for (const product of purchase.Products) {
      total += product.price * product.quantity
    }
    return {...purchase, total}
  })

})

// construct url for image stored in backend
function getImage(imageUrl){
  return `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}${imageUrl}`
}

</script>

<template>
  <section>
    <h1>Purchases</h1>
    <article v-for="purchase in computedPurchases" :key="purchase._id">
      <ul>
        <li v-for="product in purchase.Products" :key="product.productId">
          <img v-if="product.image" :src="getImage(product.image)" :alt="product.name">
          <img v-else src="../assets/images/no-image.svg" :alt="product.name">
          {{product.name}}
          <p>€{{product.price.toFixed(2)}} x {{product.quantity}}</p>
          <hr>
        </li>
      </ul>
      <h2>Total: €{{purchase.total.toFixed(2)}}</h2>
    </article>
  </section>


</template>

<style scoped>
section{
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 3rem;
  padding: 4rem;
}
article {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-content: flex-start;
  align-items: flex-start;
  width: 100%;
  background-color: #1e293b;
  border-radius: 0.9rem;
  padding: 2rem;
  box-sizing: border-box;
  gap: 2rem;
}
ul {
  display: flex;
  flex-direction: column;
  gap: 1rem
}
li {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}
a{
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
  color: white;
  text-decoration: none;
  font-size: 1.5rem;
  transition: color 0.2s ease-in-out;
  font-weight: bold;
  font-family: "Arial", sans-serif;
}
a:hover{
  color: #01BBF1;
}

a:hover img{
  transform: scale(1.1);
}
img {
  object-fit: contain;
  width: 4rem;
  height: 4rem;
  transition: transform 0.3s ease-in-out;
}

hr {
  flex-basis: 100%;
  margin-top: 1rem;
  border: 1.5px solid #0056C1;
  border-radius: 1rem;
}

@media screen and (min-width: 0px) and (max-width: 768px) {
  article{
    flex-direction: column;
  }
}

</style>
