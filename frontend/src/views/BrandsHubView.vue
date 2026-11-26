<!--
  @view BrandsHubView
  @description Unified Brands discovery page wrapping CatalogueView in 'brands-index' mode
  (displays horizontal Brand cards above unified filter toolbar and product grid per Stitch 45485224).
-->

<script setup lang="ts">
import CatalogueView from '@/views/CatalogueView.vue'
</script>

<template>
  <CatalogueView page-mode="brands-index" />
</template>
