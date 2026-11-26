<!--
  @view CategoriesHubView
  @description Unified Categories discovery page wrapping CatalogueView in 'categories-all' mode
  (displays filterable product grid across all child categories without redundant tile clutter).
-->

<script setup lang="ts">
import CatalogueView from '@/views/CatalogueView.vue'
</script>

<template>
  <CatalogueView page-mode="categories-all" />
</template>
