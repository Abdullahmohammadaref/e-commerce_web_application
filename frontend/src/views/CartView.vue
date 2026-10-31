<script setup lang="ts">
import { useCartStore } from '@/stores/cartStore'
import { useAuthenticatedStore } from '@/stores/authenticatedStore'
import { nextTick, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import IncrementOrDecrementButton from '@/components/IncrementOrDecrementButton.vue'
import ButtonOne from '@/components/ButtonOne.vue'

const cart = useCartStore()
const authenticatedStore = useAuthenticatedStore()

// PayPal logic
onMounted(async () => {
  await nextTick()
  if (window.paypal) {
    window.paypal
      .Buttons({
        style: {
          shape: 'pill',
          layout: 'vertical',
          color: 'gold',
          label: 'paypal',
        },

        createOrder: async () => {
          try {
            const response = await fetch(
              `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/purchase/api/create-purchase`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  products: JSON.parse(JSON.stringify(cart.products)),
                }),
              },
            )

            const purchaseDetails = await response.json()

            if (purchaseDetails.id) {
              return purchaseDetails.id
            } else {
              throw new Error(purchaseDetails.error || 'Purchase failed')
            }
          } catch (error) {
            alert(error.message)
          }
        },

        onApprove: async (data, actions) => {
          try {
            const response = await fetch(
              `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/purchase/api/capture-purchase`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  orderID: data.orderID,
                  products: JSON.parse(JSON.stringify(cart.products)),
                  user: JSON.parse(JSON.stringify(authenticatedStore.user)),
                }),
              },
            )
            const purchaseDetails = await response.json()

            const errorDetail = purchaseDetails?.details?.[0]

            if (purchaseDetails.error || errorDetail) {
              throw new Error(purchaseDetails.error || 'Purchase failed')
            } else {
              cart.reset()
              alert('Purchase successfully')
            }
          } catch (error) {
            alert(error.message)
            return actions.restart()
          }
        },
      })
      .render('#paypal-button-container')
  }
})

// construct url for image stored in backend
function getImage(imageUrl) {
  return `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}${imageUrl}`
}
</script>

<template>
  <section>
    <h1>Cart</h1>
    <ul>
      <li v-for="product in cart.products" :key="product._id">
        <article>
          <RouterLink :to="{ name: 'product', params: { productId: product._id } }">
            <img v-if="product.image" :src="getImage(product.image)" :alt="product.name" />
            <img v-else src="@/assets/images/no-image.svg" :alt="product.name" />
            {{ product.name }}
          </RouterLink>
          <p>€{{ (product.price * product.quantity).toFixed(2) }}</p>
        </article>
        <div>
          <IncrementOrDecrementButton @click="cart.decrementQuantity(product)"
            >-</IncrementOrDecrementButton
          >
          {{ product.quantity }}
          <IncrementOrDecrementButton @click="cart.addItem(product)">+</IncrementOrDecrementButton>
          <ButtonOne id="deleteButton" :type="'button'" @click="cart.removeItem(product)"
            >Remove</ButtonOne
          >
        </div>
        <hr />
      </li>
    </ul>
    <!--  <h2>Total: {{purchase.total.toFixed(2)}}</h2>-->
    <div v-if="cart.products.length > 0" id="paypal-button-container"></div>
  </section>
</template>

<style scoped>
section {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 3rem;
  padding: 4rem;
}
ul {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
li {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}
article {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
}
div {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
}
a {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
  color: white;
  text-decoration: none;
  font-size: 1.5rem;
  transition: color 0.2s ease-in-out;
  font-weight: bold;
  font-family: 'Arial', sans-serif;
}
a:hover {
  color: #01bbf1;
}

a:hover img {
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
  border: 1.5px solid #0056c1;
  border-radius: 1rem;
}

@media screen and (min-width: 0px) and (max-width: 768px) {
  li {
    flex-direction: column;
  }
}

#deleteButton {
  background-color: #991b1b;
  padding-bottom: 2rem;
  font-size: 1.2rem;
}
#deleteButton:hover {
  box-shadow: 0 7px 20px hsla(0, 70%, 35.29%, 0.6);
}
</style>
