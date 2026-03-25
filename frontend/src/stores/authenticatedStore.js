import {defineStore} from "pinia"
import { ref } from 'vue'

// Stores logged-in user in browser cookies
export const useAuthenticatedStore = defineStore('authenticated', () => {
  const user = ref(JSON.parse(localStorage.getItem('user')) || null)
  function login(userObject) {
    user.value = userObject;
    localStorage.setItem('user', JSON.stringify(userObject));
  }
  function logout() {
    user.value = null;
    localStorage.removeItem('user');
  }
  return { user, login, logout }
})
