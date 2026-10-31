<script setup lang="ts">
import ItemCard from '@/components/ItemCard.vue'
import { ref, onMounted, computed } from 'vue'

const props = defineProps({
  contentType: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
})

const featuredItems = ref([])

const itemsStartIndex = ref(0)
const noItemsShownPerScroll = ref(3)

// Make page more responsive by reducing number of shown items per scroll when window is smaller or vise versa.
function updatedNoItemsShownPerScroll() {
  if (window.innerWidth < 481) {
    noItemsShownPerScroll.value = 1
  } else if (window.innerWidth < 769) {
    noItemsShownPerScroll.value = 2
  } else if (window.innerWidth < 1280) {
    noItemsShownPerScroll.value = 3
  } else {
    noItemsShownPerScroll.value = 4
  }

  if (noItemsShownPerScroll.value > 3 && props.contentType === 'brand') {
    noItemsShownPerScroll.value = 3
  }
}

// fetch correct items(objects) when component is loaded
onMounted(async () => {
  try {
    let response
    if (props.contentType === 'product') {
      response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/read-products`,
        { method: 'GET' },
      )
    } else if (props.contentType === 'category') {
      response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/category/read-categories`,
        { method: 'GET' },
      )
    } else if (props.contentType === 'brand') {
      response = await fetch(`${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/brand/read-brands`, {
        method: 'GET',
      })
    } else {
      throw new Error('contentType not valid')
    }
    const items = await response.json()
    featuredItems.value = items.filter((item) => item.isFeatured === true)
    updatedNoItemsShownPerScroll()
    window.addEventListener('resize', updatedNoItemsShownPerScroll)
  } catch (error) {
    console.log(error)
    alert(error)
  }
})

const filteredItems = computed(() => {
  // a guard incase featuredItems.length is zero to prevent zero division.
  if (featuredItems.value.length === 0) {
    return []
  }
  const shownFeaturedItems = []
  const count = Math.min(noItemsShownPerScroll.value, featuredItems.value.length)
  for (let i = 0; i < count; i++) {
    shownFeaturedItems.push(
      featuredItems.value[(itemsStartIndex.value + i) % featuredItems.value.length],
    )
  }
  return shownFeaturedItems
})

const cardsSectionClass = computed(() => {
  return `cards-${props.contentType}`
})

const carouselSectionClass = computed(() => {
  return `carousel-${props.contentType}`
})

const incrementItemsStartIndex = () => {
  itemsStartIndex.value += 1
  if (itemsStartIndex.value > featuredItems.value.length - 1) {
    itemsStartIndex.value = 0
  }
}

const decrementItemsStartIndex = () => {
  itemsStartIndex.value -= 1
  if (itemsStartIndex.value < 0) {
    itemsStartIndex.value = featuredItems.value.length - 1
  }
}
</script>

<template>
  <h2>{{ title }}</h2>
  <section class="featuredItems" :class="carouselSectionClass">
    <button class="arrow" @click="decrementItemsStartIndex">
      <img src="@/assets/images/HomeView/CarouselSection/left-arrow.svg" alt="<" />
    </button>
    <section class="featuredItemsCards" :class="cardsSectionClass">
      <ItemCard
        v-for="item in filteredItems"
        :key="item._id"
        :item="item"
        :contentType="contentType"
      />
    </section>
    <button class="arrow" @click="incrementItemsStartIndex">
      <img src="@/assets/images/HomeView/CarouselSection/right-arrow.svg" alt=">" />
    </button>
  </section>
</template>

<style scoped>
h2 {
  padding: 2rem;
  text-align: left;
  font-style: oblique;
  text-decoration: underline;
  text-decoration-color: #01bbf1;
  text-decoration-thickness: 4px;
  text-underline-offset: 0.8rem;
}

.featuredItems {
  padding: 2rem;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  gap: 1rem;
}

.carousel-brand {
  gap: 0rem;
}

.featuredItemsCards {
  display: flex;
  width: 100%;
  height: 20rem;
}

.arrow {
  background: inherit;
  border-radius: 25rem;

  padding: 1rem;
  border: 0px solid black;
  cursor: pointer;
  transition: background 0.1s ease-in-out;
}
.arrow img {
  width: 2rem;
  height: 2rem;
  display: block;
}

.arrow:hover {
  background: #01bbf1;
}

@media screen and (min-width: 481px) and (max-width: 768px) {
  .featuredItems {
  }
  .cards-brand {
    height: 8rem;
    gap: 1rem;
  }
  .cards-category {
    height: 9rem;
    gap: 1rem;
  }
  .cards-product {
    height: 11rem;
    gap: 1rem;
  }
}
@media screen and (min-width: 769px) and (max-width: 1280px) {
  .featuredItems {
    margin: 0 3rem;
  }
  h2 {
    margin-left: 3rem;
  }
  .cards-brand {
    height: 10rem;
    gap: 1rem;
  }
  .cards-category {
    height: 10rem;
    gap: 2rem;
  }
  .cards-product {
    height: 13rem;
    gap: 2rem;
  }
}
@media screen and (min-width: 1280px) {
  .featuredItems {
    margin: 0 8rem;
  }
  h2 {
    margin-left: 8rem;
  }
  .carousel-brand {
    gap: 6rem;
  }
  .cards-brand {
    height: 10rem;
    gap: 6rem;
  }
  .cards-category {
    height: 13rem;
    gap: 2rem;
  }
  .cards-product {
    height: 20rem;
    gap: 2rem;
  }
}
</style>
