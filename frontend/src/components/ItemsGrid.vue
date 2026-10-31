<script setup lang="ts">
import ItemCard from '@/components/ItemCard.vue'
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthenticatedStore } from '@/stores/authenticatedStore'
import ButtonOne from '@/components/ButtonOne.vue'

const authenticatedStore = useAuthenticatedStore()

const router = useRouter()
const route = useRoute()

const props = defineProps({
  contentType: {
    type: String,
    required: true,
  },
  filterBy: {
    type: String,
    required: false,
    default: null,
  },
})

const title = ref('')

const items = ref([])
const searchBarValue = ref('')

// fetch correct items(objects) when component is first loaded
onMounted(async () => {
  let response
  if (props.contentType === 'product') {
    if (props.filterBy === 'brand') {
      response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/brands/${route.params.brandId}`,
        { method: 'GET' },
      )
    } else if (props.filterBy === 'category') {
      response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/categories/${route.params.categoryId}`,
        { method: 'GET' },
      )
    } else {
      response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/read-products`,
        { method: 'GET' },
      )
    }
  } else if (props.contentType === 'category') {
    response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/category/read-categories`,
      { method: 'GET' },
    )
  } else if (props.contentType === 'brand') {
    response = await fetch(`${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/brand/read-brands`, {
      method: 'GET',
    })
  }
  if (!response.ok) {
    await router.push({ name: '404' })
    return
  }
  items.value = await response.json()
  if (props.contentType === 'product') {
    if (props.filterBy === 'brand') {
      response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/brand/${route.params.brandId}`,
        { method: 'GET' },
      )
      const brand = await response.json()
      title.value = `${brand.name} products`
    } else if (props.filterBy === 'category') {
      response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/category/${route.params.categoryId}`,
        { method: 'GET' },
      )
      const category = await response.json()
      title.value = `${category.name} products`
    } else {
      title.value = 'Products'
    }
  } else if (props.contentType === 'category') {
    title.value = 'Categories'
  } else if (props.contentType === 'brand') {
    title.value = 'Brands'
  }
})

// filter items in real time by name based on search bar value
const filteredItems = computed(() => {
  return items.value.filter((item) =>
    item.name.toLowerCase().includes(searchBarValue.value.toLowerCase()),
  )
})
</script>

<template>
  <h1>{{ title }}</h1>
  <div class="container1">
    <input type="text" v-model="searchBarValue" placeholder="Search by name" />
    <ButtonOne
      class="buttonOne"
      v-if="
        authenticatedStore.user &&
        authenticatedStore.user.isAdmin &&
        props.contentType === 'category'
      "
      :to="{ name: 'newCategoryAdmin' }"
      >Add new category</ButtonOne
    >
    <ButtonOne
      class="buttonOne"
      v-if="
        authenticatedStore.user && authenticatedStore.user.isAdmin && props.contentType === 'brand'
      "
      :to="{ name: 'newBrandAdmin' }"
      >Add new brand</ButtonOne
    >

    <ButtonOne
      class="buttonOne"
      v-if="
        authenticatedStore.user &&
        authenticatedStore.user.isAdmin &&
        props.contentType === 'product'
      "
      :to="{ name: 'newProductAdmin' }"
      >Add new product</ButtonOne
    >
    <ButtonOne
      class="buttonOne"
      v-if="
        authenticatedStore.user &&
        authenticatedStore.user.isAdmin &&
        props.contentType === 'product' &&
        props.filterBy === 'category'
      "
      :to="{ name: 'categoryAdmin', params: { categoryId: route.params.categoryId } }"
      >Edit category</ButtonOne
    >
    <ButtonOne
      class="buttonOne"
      v-if="
        authenticatedStore.user &&
        authenticatedStore.user.isAdmin &&
        props.contentType === 'product' &&
        props.filterBy === 'brand'
      "
      :to="{ name: 'brandAdmin', params: { brandId: route.params.brandId } }"
      >Edit brand</ButtonOne
    >
  </div>
  <section id="itemsCards">
    <ItemCard
      v-for="item in filteredItems"
      :key="item._id"
      :item="item"
      :contentType="contentType"
    />
  </section>
</template>

<style scoped>
.container1 {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}
.buttonOne {
  margin-right: 3rem;
  margin-top: 2rem;
}
h1 {
  margin-left: 3rem;
}
#itemsCards {
  display: grid;
  padding: 3rem;
  justify-items: center;
  grid-gap: 2rem;
}
input {
  height: 2rem;
  width: 20%;
  padding-left: 1rem;
  margin-top: 2rem;
  margin-left: 3rem;
  border-radius: 0.5rem;
  border: none;
  color: black;
  transition: background-color 0.2s ease-in-out;
}
input:focus {
  outline: none;
  border: #01bbf1 3px solid;
}

input::placeholder {
  color: #0f172a;
  opacity: 0.7;
}

@media screen and (min-width: 0px) and (max-width: 480px) {
  #itemsCards {
    grid-template-columns: repeat(1, 1fr);
  }
}
@media screen and (min-width: 481px) and (max-width: 768px) {
  #itemsCards {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media screen and (min-width: 769px) {
  #itemsCards {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
