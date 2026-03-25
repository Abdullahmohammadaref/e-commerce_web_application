import {defineStore} from "pinia"
import { ref } from 'vue'

// Handles getting the cart when page is first loaded.
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart')) || []
  } catch (error) {
    return []
  }
}

// Stores cart items in browser cookies
export const useCartStore = defineStore('cart', () => {
  const products = ref(getCart())
  function addItem(product) {
    const existingProduct = products.value.find(Product => Product._id === product._id);

    if (existingProduct) {
      if(existingProduct.quantity < product.stock) {
        existingProduct.quantity++
        localStorage.setItem('cart', JSON.stringify(products.value));
      } else {
        alert("cart items exceed the stock (item filed to add)")
      }
    } else {
      products.value.push({ ...product, quantity: 1 });
      localStorage.setItem('cart', JSON.stringify(products.value));
    }
  }
  function removeItem(product) {
    const index = products.value.findIndex(Product => Product._id === product._id);
    if (index !== -1) {
      products.value.splice(index, 1);
      localStorage.setItem('cart', JSON.stringify(products.value));
    }
  }
  function decrementQuantity(product){
    const index = products.value.findIndex(Product => Product._id === product._id);
    if (index !== -1) {
      if(products.value[index].quantity === 1){
        products.value.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(products.value));
      } else {
        products.value[index].quantity--;
        localStorage.setItem('cart', JSON.stringify(products.value));
      }
    }
  }
  function reset(){
      localStorage.removeItem('cart')
      products.value = [];
  }

  return { products, addItem, removeItem, decrementQuantity, reset }
})
