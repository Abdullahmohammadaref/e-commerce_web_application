<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ButtonOne from '@/components/ButtonOne.vue'

const router = useRouter()
const route = useRoute()

const props = defineProps({
  table: {
    type: String,
    required: true,
  },
  operation: {
    type: String,
    required: true,
  },
})

const errorMessage = ref(null)
const imageInput = ref(null)
const brand = ref(null)
const name = ref('')
const isFeatured = ref(false)
const category = ref(null)
const price = ref(null)
const stock = ref(null)
const product = ref(null)
const description = ref('')
const categories = ref([])
const brands = ref([])

// fetch correct item(object) when component is first loaded
onMounted(async () => {
  if (props.operation === 'update') {
    if (props.table === 'brands') {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/brand/${route.params.brandId}`,
        { method: 'GET' },
      )
      if (!response.ok) {
        await router.push({ name: '404' })
        return
      }
      brand.value = await response.json()
      name.value = brand.value.name
      isFeatured.value = brand.value.isFeatured
    } else if (props.table === 'categories') {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/category/${route.params.categoryId}`,
        { method: 'GET' },
      )
      if (!response.ok) {
        await router.push({ name: '404' })
        return
      }
      category.value = await response.json()
      name.value = category.value.name
      isFeatured.value = category.value.isFeatured
    } else if (props.table === 'products') {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/${route.params.productId}`,
        { method: 'GET' },
      )
      if (!response.ok) {
        await router.push({ name: '404' })
        return
      }
      product.value = await response.json()
      name.value = product.value.name
      // Safely assign category and brand IDs, checking if they exist first
      if (product.value.category) {
        category.value = product.value.category._id
      }
      if (product.value.brand) {
        brand.value = product.value.brand._id
      }
      price.value = product.value.price
      stock.value = product.value.stock
      isFeatured.value = product.value.isFeatured
      description.value = product.value.description
    }
  }
  if (props.table === 'products') {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/category/read-categories`,
      { method: 'GET' },
    )
    categories.value = await response.json()
    const response2 = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/brand/read-brands`,
      { method: 'GET' },
    )
    brands.value = await response2.json()
  }
})

// Handle image uploads to avoid conflicts
const handleImageUpload = (event) => {
  if (event.target.files && event.target.files.length > 0) {
    imageInput.value = event.target.files[0]
  } else {
    imageInput.value = null
  }
}

// Direct execution to the correct function when submitting form
const formSubmit = () => {
  if (props.table === 'products') {
    productForm()
  } else if (props.table === 'brands') {
    brandForm()
  } else if (props.table === 'categories') {
    categoryForm()
  }
}

const updateBrand = async () => {
  try {
    const formData = new FormData()
    formData.append('name', name.value)
    formData.append('isFeatured', isFeatured.value)
    if (imageInput.value) {
      formData.append('image', imageInput.value)
    }

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/brand/update-brand/${route.params.brandId}`,
      {
        method: 'PUT',
        body: formData,
      },
    )

    const responseData = await response.json()
    if (!response.ok) {
      throw new Error(responseData.message || "Brand data couldn't be updated")
    } else {
      alert('Brand updated successfully')
      await router.push({ name: 'brand-products', params: { brandId: responseData._id } })
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}
const createNewBrand = async () => {
  try {
    const formData = new FormData()
    formData.append('name', name.value)
    formData.append('isFeatured', isFeatured.value)
    if (imageInput.value) {
      formData.append('image', imageInput.value)
    }

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/brand/create-brand`,
      {
        method: 'POST',
        body: formData,
      },
    )

    const responseData = await response.json()
    if (!response.ok) {
      throw new Error(responseData.message || "Brand couldn't be created")
    } else {
      alert('Brand created successfully')
      await router.push({ name: 'brand-products', params: { brandId: responseData._id } })
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}
const deleteBrand = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/brand/delete-brand/${route.params.brandId}`,
      { method: 'DELETE' },
    )
    const responseMessage = await response.json()
    if (!response.ok) {
      throw new Error(responseMessage.message || 'Deletion failed')
    } else {
      alert('Deletion successful')
      await router.push({ name: 'brands' })
    }
  } catch (error) {
    alert(error.message)
  }
}
const brandForm = () => {
  if (props.operation === 'create') {
    createNewBrand()
  } else if (props.operation === 'update') {
    updateBrand()
  }
}

const createNewCategory = async () => {
  try {
    const formData = new FormData()
    formData.append('name', name.value)
    formData.append('isFeatured', isFeatured.value)
    if (imageInput.value) {
      formData.append('image', imageInput.value)
    }

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/category/create-category`,
      {
        method: 'POST',
        body: formData,
      },
    )

    const responseData = await response.json()
    if (!response.ok) {
      throw new Error(responseData.message || "Category couldn't be created")
    } else {
      alert('Category created successfully')
      await router.push({ name: 'category-products', params: { categoryId: responseData._id } })
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}
const updateCategory = async () => {
  try {
    const formData = new FormData()
    formData.append('name', name.value)
    formData.append('isFeatured', isFeatured.value)
    if (imageInput.value) {
      formData.append('image', imageInput.value)
    }

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/category/update-category/${route.params.categoryId}`,
      {
        method: 'PUT',
        body: formData,
      },
    )

    const responseData = await response.json()
    if (!response.ok) {
      throw new Error(responseData.message || "Category data couldn't be updated")
    } else {
      alert('Category updated successfully')
      await router.push({ name: 'category-products', params: { categoryId: responseData._id } })
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}
const deleteCategory = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/category/delete-category/${route.params.categoryId}`,
      { method: 'DELETE' },
    )
    const responseMessage = await response.json()
    if (!response.ok) {
      throw new Error(responseMessage.message || 'Deletion failed')
    } else {
      alert('Deletion successful')
      await router.push({ name: 'categories' })
    }
  } catch (error) {
    alert(error.message)
  }
}
const categoryForm = () => {
  if (props.operation === 'create') {
    createNewCategory()
  } else if (props.operation === 'update') {
    updateCategory()
  }
}

const createNewProduct = async () => {
  try {
    const formData = new FormData()
    formData.append('name', name.value)
    formData.append('category', category.value)
    formData.append('brand', brand.value)
    formData.append('price', price.value)
    formData.append('stock', stock.value)
    formData.append('isFeatured', isFeatured.value)
    formData.append('description', description.value)
    if (imageInput.value) {
      formData.append('image', imageInput.value)
    }

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/create-product`,
      {
        method: 'POST',
        body: formData,
      },
    )

    const responseData = await response.json()
    if (!response.ok) {
      throw new Error(responseData.message || "Product couldn't be created")
    } else {
      alert('Product created successfully')
      await router.push({ name: 'product', params: { productId: responseData._id } })
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}
const updateProduct = async () => {
  try {
    const formData = new FormData()
    formData.append('name', name.value)
    formData.append('category', category.value)
    formData.append('brand', brand.value)
    formData.append('price', price.value)
    formData.append('stock', stock.value)
    formData.append('isFeatured', isFeatured.value)
    formData.append('description', description.value)
    if (imageInput.value) {
      formData.append('image', imageInput.value)
    }

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/update-product/${route.params.productId}`,
      {
        method: 'PUT',
        body: formData,
      },
    )

    const responseData = await response.json()
    if (!response.ok) {
      throw new Error(responseData.message || "Product data couldn't be updated")
    } else {
      alert('Product updated successfully')
      await router.push({ name: 'product', params: { productId: responseData._id } })
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}
const deleteProduct = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/product/delete-product/${route.params.productId}`,
      { method: 'DELETE' },
    )
    const responseMessage = await response.json()
    if (!response.ok) {
      throw new Error(responseMessage.message || 'Deletion failed')
    } else {
      alert('Deletion successful')
      await router.push({ name: 'products' })
    }
  } catch (error) {
    alert(error.message)
  }
}
const productForm = () => {
  if (props.operation === 'create') {
    createNewProduct()
  } else if (props.operation === 'update') {
    updateProduct()
  }
}

// Direct to the correct delete function
const deleteItem = () => {
  if (props.table === 'products') {
    deleteProduct()
  } else if (props.table === 'brands') {
    deleteBrand()
  } else if (props.table === 'categories') {
    deleteCategory()
  }
}
</script>

<template>
  <form @submit.prevent="formSubmit">
    <h1>{{ operation }} {{ table }}</h1>
    <div class="errorMessage" v-if="errorMessage">{{ errorMessage }}</div>
    <div class="formRow">
      <label for="name">Name:</label>
      <input type="text" id="name" v-model="name" placeholder="Name" required />
    </div>
    <div class="formRow">
      <label for="isFeatured">Featured:</label>
      <input type="checkbox" id="isFeatured" v-model="isFeatured" />
    </div>
    <div v-if="table === 'products'" class="formRow">
      <label for="category">Category:</label>
      <select id="category" v-model="category" required>
        <option value="">Select a category</option>
        <option v-for="category in categories" :key="category._id" :value="category._id">
          {{ category.name }}
        </option>
      </select>
      <ButtonOne
        v-if="category"
        class="button"
        :to="{ name: 'categoryAdmin', params: { categoryId: category } }"
        >Edit Selected Category</ButtonOne
      >
    </div>
    <div v-if="table === 'products'" class="formRow">
      <label for="brand">Brand:</label>
      <select id="brand" v-model="brand" required>
        <option value="">Select a brand</option>
        <option v-for="brand in brands" :key="brand._id" :value="brand._id">
          {{ brand.name }}
        </option>
      </select>
      <ButtonOne
        v-if="brand"
        class="button"
        :to="{ name: 'brandAdmin', params: { brandId: brand } }"
        >Edit Selected Brand</ButtonOne
      >
    </div>
    <div v-if="table === 'products'" class="formRow">
      <label for="price">Price:</label>
      <input type="number" id="price" v-model="price" placeholder="Price" required />
    </div>
    <div v-if="table === 'products'" class="formRow">
      <label for="stock">Stock:</label>
      <input type="number" id="stock" v-model="stock" placeholder="Stock" required />
    </div>
    <div class="formRow">
      <label for="image">Image:</label>
      <input type="file" accept="image/*" id="image" @change="handleImageUpload" />
    </div>
    <div v-if="table === 'products'" class="formRow">
      <label for="description">Description:</label>
      <textarea
        id="description"
        v-model="description"
        placeholder="Description"
        required
      ></textarea>
    </div>
    <ButtonOne class="button" :type="'submit'">{{ operation }}</ButtonOne>
    <ButtonOne id="deleteButton" :type="'button'" v-if="operation === 'update'" @click="deleteItem"
      >Delete</ButtonOne
    >
  </form>
</template>

<style scoped>
form {
  display: flex;
  flex-direction: column;
  border-radius: 0.8rem;
  background-color: #1e293b;
  gap: 2rem;
  margin: 1rem auto;
  padding: 2rem;
  width: 60%;
}
.button {
  width: 7rem;
  padding-bottom: 2.5rem;
}
.formRow {
  display: flex;
  flex-direction: row;
  gap: 2rem;
}
.formRow > .button {
  width: 12rem;
  font-size: 1rem;
  padding: 0.5rem;
  padding-bottom: 0;
}

#deleteButton {
  background-color: #991b1b;
}
#deleteButton:hover {
  box-shadow: 0 7px 20px hsla(0, 70%, 35.29%, 0.6);
}
</style>
