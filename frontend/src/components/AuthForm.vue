<script setup lang="ts">
import ButtonOne from '@/components/ButtonOne.vue'
import { ref } from 'vue'
import { useAuthenticatedStore } from '@/stores/authenticatedStore.js'
import { useRouter } from 'vue-router'

const router = useRouter()
const authenticator = useAuthenticatedStore()

const errorMessage = ref(null)

const username = ref('')
const password = ref('')

const props = defineProps({
  action: {
    type: String,
    required: true,
  },
})

const login = async () => {
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.value,
        password: password.value,
      }),
    })

    const responseData = await response.json()
    if (!response.ok) {
      throw new Error(responseData.message || 'Login failed')
    } else {
      authenticator.login(responseData.user)
      await router.push({ name: 'home' })
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}
const register = async () => {
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_LOCAL_HOST || ''}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.value,
        password: password.value,
      }),
    })
    const responseData = await response.json()
    if (!response.ok) {
      throw new Error(responseData.message || 'Registration failed')
    } else {
      authenticator.login(responseData.user)
      await router.push({ name: 'home' })
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}

const submit = () => {
  if (props.action === 'login') {
    login()
  }
  if (props.action === 'register') {
    register()
  }
}
</script>

<template>
  <form @submit.prevent="submit">
    <h1 v-if="action === 'login'">Login</h1>
    <h1 v-if="action === 'register'">Register</h1>
    <div id="errorMessage" v-if="errorMessage">{{ errorMessage }}</div>
    <label for="username">Username:</label>
    <input type="text" id="username" v-model="username" placeholder="Username" required />
    <label for="password">Password:</label>
    <input type="password" id="password" v-model="password" placeholder="Password" required />
    <ButtonOne class="buttonOne" v-if="action === 'login'">Login</ButtonOne>
    <ButtonOne class="buttonOne" v-if="action === 'register'">Register</ButtonOne>
    <RouterLink v-if="action === 'login'" to="/register">Register</RouterLink>
    <RouterLink v-if="action === 'register'" to="/login">Login</RouterLink>
  </form>
</template>

<style scoped>
.buttonOne {
  height: 3rem;
}
form {
  display: flex;
  flex-direction: column;
  margin: 2rem auto 1rem;
  padding: 3rem;
  gap: 1rem;
  background-color: #1e293b;
  border-radius: 0.6rem;
  box-shadow: 0 1px 6px hsla(0, 0%, 0%, 0.3);
}

form > h1 {
  text-align: center;
  font-size: 3em;
}

form > div {
}

form > label {
  font-size: 1.5em;
}

form > input {
  height: 2rem;
  padding: 0.5rem;
  padding-left: 1rem;
  font-size: 1rem;
  border-radius: 0.7rem;
}

form > input:focus {
  outline: none;
  border: #01bbf1 3px solid;
}

form > a {
  color: white;
  font-size: 1.3rem;
}

#errorMessage {
  color: red;
}

@media screen and (min-width: 0px) and (max-width: 480px) {
  form {
    max-width: 70%;
  }
}
@media screen and (min-width: 481px) and (max-width: 768px) {
  form {
    max-width: 60%;
  }
}
@media screen and (min-width: 769px) and (max-width: 1280px) {
  form {
    max-width: 40%;
  }
}
@media screen and (min-width: 1280px) {
  form {
    max-width: 20%;
  }
}
</style>
