<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

const routerUrl = ref(null)

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
  contentType: {
    type: String,
    required: true,
  },
})

// fetch correct item(object) when component is first loaded
onMounted(() => {
  try {
    if (props.contentType === 'category') {
      routerUrl.value = { name: 'category-products', params: { categoryId: props.item._id } }
    } else if (props.contentType === 'product') {
      routerUrl.value = { name: 'product', params: { productId: props.item._id } }
    } else if (props.contentType === 'brand') {
      routerUrl.value = { name: 'brand-products', params: { brandId: props.item._id } }
    } else {
      throw new Error('Content type not valid')
    }
  } catch (error) {
    console.log(error)
    alert(error)
  }
})

// get item image from backend
const itemImage = computed(() => {
  return `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}${props.item.image}`
})
</script>

<template>
  <RouterLink :to="routerUrl">
    <article>
      <div>
        <img v-if="item.image" :src="itemImage" :alt="item.name" />
        <img v-else src="../assets/images/no-image.svg" :alt="item.name" />
        <h3>{{ item.name }}</h3>
      </div>
    </article>
  </RouterLink>
</template>

<style scoped>
article {
  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: column;
}

article > div {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  /* Ensure boxes content dont overflow when width is changed*/
  box-sizing: border-box;
  overflow: hidden;
  width: 100%;
}

article > div > h3 {
  padding-top: 1rem;
}

a {
  text-decoration: none;
  color: inherit;
  width: 100%;
  height: 100%;
  text-align: center;
  border-radius: 0.6rem;
  box-shadow: 0 1px 6px hsla(0, 0%, 0%, 0.3);
  transition: box-shadow 0.2s ease-in-out;
}

a:hover {
  box-shadow: 0 20px 30px hsla(201.57, 99.09%, 42.94%, 0.3);
}

a:hover img {
  transform: scale(1.1);
}

img {
  width: 100%;
  height: 100%;
  /*
  max-width: 100%;
  max-height: 100%;
  margin: 0 auto;
  */
  object-fit: contain;
  transition: transform 0.3s ease-in-out;
}
</style>
