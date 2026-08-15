<script setup lang="ts">
  import { RouterLink } from 'vue-router'
  import { useAuthenticatedStore } from '@/stores/authenticatedStore'
  import { ref } from 'vue'

  const authenticatedStore = useAuthenticatedStore()

  const accountDropdownShown = ref(false)

  const accountDropdownToggle = () => {
    accountDropdownShown.value = !accountDropdownShown.value
  }

  defineProps({
    isShown: {
      type: Boolean,
      required: true,
    },
  })
</script>

<template>
  <header>
    <div id="header-row-1">
      <button id="menu-button" type="button" @click="$emit('toggleSidebar')">
        <img v-if="isShown" id="burger-icon" src="@/assets/images/Navbar/x.svg" alt="menu">
        <img v-if="!isShown" id="burger-icon" src="@/assets/images/Navbar/burger.svg" alt="menu">
      </button>

      <RouterLink :to="{name : 'home'}">
        <img id="logo" src="@/assets/images/karizma_logo.svg" alt="Karizma">
      </RouterLink>
      <ul>
        <li>
          <RouterLink :to="{name : 'cart'}">
            <img id="cart-icon" src="@/assets/images/Navbar/cart.svg" alt="cart">
          </RouterLink>
        </li>
        <li>
          <button @click="accountDropdownToggle">
            <img id="account-icon" src="@/assets/images/Navbar/account.svg" alt="account">
          </button>

          <div id="account-dropdown" :class="{ 'accountDropdownShown': accountDropdownShown }">
            <ul>
              <li v-if="authenticatedStore.user">
                <RouterLink :to="{name : 'purchases'}">Purchases</RouterLink>
              </li>
              <li v-if="authenticatedStore.user">
                <RouterLink :to="{name : 'login'}" @click="authenticatedStore.logout">Logout</RouterLink>
              </li>
              <li v-if="!authenticatedStore.user">
                <RouterLink :to="{name : 'login'}">login</RouterLink>
              </li>
              <li v-if="!authenticatedStore.user">
                <RouterLink :to="{name : 'register'}">Register</RouterLink>
              </li>
            </ul>
          </div>

        </li>
      </ul>

    </div>

    <div id="header-row-2">

      <nav id="navbar">
        <ul>
          <li>
            <RouterLink :to="{name : 'home'}">Home</RouterLink>
          </li>
          <li>
            <RouterLink :to="{name : 'categories'}">Categories</RouterLink>
          </li>
          <li>
            <RouterLink :to="{name : 'products'}">Products</RouterLink>
          </li>
          <li>
            <RouterLink :to="{name : 'brands'}">Brands</RouterLink>
          </li>

        </ul>
      </nav>
    </div>
  </header>

</template>
<style scoped>
header{
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 0.5em;
}
#header-row-1{
  margin: 1rem;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  position: relative;
}
#header-row-2{
  margin: 1rem;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
}
#menu-button {
  margin-left: 1rem;
}

#logo{
  width: 100%;
  height: 4rem;
}
#burger-icon {
  width: 100%;
  height: 2rem;
  transition: transform 0.1s ease-in-out;
}
#account-icon{
  width: 100%;
  height: 2rem;
  transition: transform 0.1s ease-in-out;
}
#cart-icon{
  width: 100%;
  height: 2rem;
  transition: transform 0.1s ease-in-out;
  position: relative;
  top: 2px;
}
/*Navbar*/
@media screen and (min-width: 0px) and (max-width: 480px){
  #header-row-2 {
    display: none;
  }
}
@media screen and (min-width: 481px) and (max-width: 768px){
  #header-row-2 {
    display: none;
  }
}
@media screen and (min-width: 769px) and (max-width: 1280px){
  #menu-button {
    visibility: hidden;
  }
}
@media screen and (min-width: 1280px){
  #menu-button {
    visibility: hidden;
  }
}


#navbar > ul {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  list-style: none;
  gap: 1em;
}
#navbar > ul > li > a {
  text-decoration: none;
  color: inherit;
  font-family: "Arial", sans-serif;
  font-size: 1.2rem;
  font-weight: bold;
  text-align: center;
  transition: color 0.2s ease-in-out;
}


#navbar > ul > li > a:hover {
  color: #01BBF1;
}

#menu-button {
  border: 0rem;
  background: #0f172a;
}
#burger-icon:hover {
  transform: scale(1.2);
}
/*logo*/
#header-row-1 > a {
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  left: 50%;
  /*TODO*/
  transform: translateX(-50%);
}


/*Extra buttons*/
#header-row-1 > ul {
  display: flex;
  justify-content: center;
  align-items: center;
  list-style: none;
  margin-right: 1rem;
  gap: 1em;
}
#header-row-1 > ul > li {
  display: flex;
  justify-content: center;
  align-items: center;

}

#header-row-1 > ul > li > button {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 0rem;
  background: #0f172a;
}

#account-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 11;
  background: #0f172a;
  border-radius: 0.6rem;
  box-shadow: 0 1px 6px hsla(0, 0%, 0%, 0.3);
  width: 11rem;
  pointer-events: none;
  visibility: hidden;
  opacity: 0;
  transform: translateY(-2rem);
  transition: transform 0.2s ease-in-out, opacity 0.2s ease-in-out;
}

#account-dropdown.accountDropdownShown {
  pointer-events: auto;
  visibility: visible;
  opacity: 1;
  transform: translateY(1rem);
}

#account-dropdown > ul {
  list-style: none;
  margin: 0.5rem;
}

#account-dropdown > ul > li {
  padding: 0.5rem;
  padding-left: 1.5rem;
}

#account-dropdown > ul > li > a:hover{
  transform: scale(1.2);
}

#account-dropdown > ul > li > a {
  display: inline-block;
  text-decoration: none;
  color: inherit;
  font-family: "Arial", sans-serif;
  font-size: 1.1rem;
  font-weight: bold;
  text-align: center;
  transition: transform 0.2s ease-in-out;
}

#account-icon:hover{
  transform: scale(1.2);
}
#cart-icon:hover{
  transform: scale(1.2);
}
</style>
