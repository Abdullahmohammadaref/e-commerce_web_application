<!--
  @view PurchasesView
  @description Legacy redirect view forwarding /purchases directly to /account/orders (OrdersView).
-->

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

onMounted(() => {
  router.replace('/account/orders')
})
</script>

<template>
  <div></div>
</template>
