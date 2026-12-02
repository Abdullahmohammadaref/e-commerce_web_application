/**
 * @file router/index.js
 * @description Central Vue Router configuration managing customer storefront discovery routes,
 * the enclosed checkout and order pages, authentication redirects, and role-guarded staff admin
 * console routes.
 */

import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Public Storefront Discovery Routes
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/catalogue',
      name: 'catalogue',
      component: () => import('@/views/CatalogueView.vue'),
      meta: { pageMode: 'catalogue' },
    },
    {
      path: '/catalogue/:categorySlug',
      name: 'catalogue-category',
      component: () => import('@/views/CatalogueView.vue'),
      meta: { pageMode: 'category-group' },
    },
    {
      path: '/catalogue/:categorySlug/:subCategorySlug',
      name: 'catalogue-subcategory',
      component: () => import('@/views/CatalogueView.vue'),
      meta: { pageMode: 'category-leaf' },
    },
    {
      path: '/categories',
      name: 'categories',
      component: () => import('@/views/CategoriesHubView.vue'),
      meta: { pageMode: 'categories-all' },
    },
    {
      path: '/categories/:categorySlug',
      name: 'category-products',
      component: () => import('@/views/CatalogueView.vue'),
      meta: { pageMode: 'category-group' },
    },
    {
      path: '/categories/:categorySlug/:subCategorySlug',
      name: 'subcategory-products',
      component: () => import('@/views/CatalogueView.vue'),
      meta: { pageMode: 'category-leaf' },
    },
    {
      path: '/products',
      name: 'products',
      component: () => import('@/views/CatalogueView.vue'),
      meta: { pageMode: 'products' },
    },
    {
      path: '/product/:idOrSlug',
      name: 'product',
      component: () => import('@/views/ProductView.vue'),
    },
    {
      path: '/brands',
      name: 'brands',
      component: () => import('@/views/BrandsHubView.vue'),
      meta: { pageMode: 'brands-index' },
    },
    {
      path: '/brands/:brandSlug',
      name: 'brand-products',
      component: () => import('@/views/CatalogueView.vue'),
      meta: { pageMode: 'brand-detail' },
    },
    {
      path: '/search',
      name: 'search',
      component: () => import('@/views/SearchView.vue'),
    },

    // Authentication pages routes
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
    },

    // Dedicated Admin Login Portal
    {
      path: '/admin/login',
      name: 'adminLogin',
      component: () => import('@/views/admin/AdminLoginView.vue'),
    },

    // Staff Administrative Routes (Protected by requiresStaff)
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/admin/AdminView.vue'),
      meta: {
        requiresStaff: true,
      },
    },
    {
      path: '/admin/products',
      name: 'productsAdmin',
      component: () => import('@/views/admin/AdminProductsView.vue'),
      meta: {
        requiresStaff: true,
      },
    },
    {
      path: '/admin/products/new',
      name: 'newProductAdmin',
      component: () => import('@/views/admin/AdminProductEditView.vue'),
      meta: {
        requiresStaff: true,
      },
    },
    {
      path: '/admin/products/:productId',
      name: 'productAdmin',
      component: () => import('@/views/admin/AdminProductEditView.vue'),
      meta: {
        requiresStaff: true,
      },
    },
    {
      path: '/admin/categories',
      name: 'categoriesAdmin',
      component: () => import('@/views/admin/AdminCategoriesView.vue'),
      meta: {
        requiresStaff: true,
      },
    },
    {
      path: '/admin/settings/storefront',
      name: 'storefrontSettingsAdmin',
      component: () => import('@/views/admin/AdminStorefrontCmsView.vue'),
      meta: {
        requiresStaff: true,
      },
    },
    {
      path: '/admin/settings/business',
      name: 'businessSettingsAdmin',
      component: () => import('@/views/admin/AdminBusinessSettingsView.vue'),
      meta: {
        requiresStaff: true,
      },
    },
    {
      path: '/admin/orders',
      name: 'ordersAdmin',
      component: () => import('@/views/admin/AdminOrdersView.vue'),
      meta: {
        requiresStaff: true,
      },
    },
    {
      path: '/admin/orders/:orderNumber',
      name: 'orderAdmin',
      component: () => import('@/views/admin/AdminOrderDetailView.vue'),
      meta: {
        requiresStaff: true,
      },
    },

    // Shopping Cart: Guest Checkout Invariant allows unauthenticated access
    {
      path: '/cart',
      name: 'cart',
      component: () => import('@/views/CartView.vue'),
    },
    {
      path: '/wishlist',
      name: 'wishlist',
      component: () => import('@/views/WishlistView.vue'),
    },
    {
      path: '/wishlist/share/:token',
      name: 'shared-wishlist',
      component: () => import('@/views/SharedWishlistView.vue'),
      meta: {
        shareType: 'wishlist',
      },
    },
    {
      path: '/cart/share/:token',
      name: 'shared-cart',
      component: () => import('@/views/SharedWishlistView.vue'),
      meta: {
        shareType: 'cart',
      },
    },
    // Phase 05: Enclosed guest/customer checkout, payment return, and order pages
    {
      path: '/checkout',
      name: 'checkout',
      component: () => import('@/views/CheckoutView.vue'),
    },
    {
      path: '/checkout/callback',
      name: 'checkout-callback',
      component: () => import('@/views/CheckoutCallbackView.vue'),
    },
    {
      path: '/checkout/success',
      name: 'checkout-success',
      component: () => import('@/views/OrderSuccessView.vue'),
    },
    {
      path: '/checkout/failed',
      name: 'checkout-failed',
      component: () => import('@/views/OrderFailedView.vue'),
    },
    {
      path: '/orders/track',
      name: 'order-track',
      component: () => import('@/views/OrderDetailView.vue'),
    },
    {
      path: '/orders/:orderNumber/invoice',
      name: 'order-invoice',
      component: () => import('@/views/InvoiceView.vue'),
    },
    {
      path: '/account/orders/:orderNumber',
      name: 'account-order',
      component: () => import('@/views/OrderDetailView.vue'),
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/account/claim',
      name: 'account-claim',
      component: () => import('@/views/AccountClaimView.vue'),
    },
    // User Purchases & Orders (Requires authenticated account)
    {
      path: '/purchases',
      name: 'purchases',
      component: () => import('@/views/PurchasesView.vue'),
      meta: {
        requiresAuth: true,
      },
    },
    // Route to a 404 page when URL is not found in routes
    {
      path: '/:pathMatch(.*)*',
      name: '404',
      component: () => import('@/views/404View.vue'),
    },
  ],
})

let guestSessionInitialized = false

// Route guard to prevent unauthorized access
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // Initialize guest session once on application boot
  if (!guestSessionInitialized) {
    guestSessionInitialized = true
    authStore.initGuestSession().catch(() => {})
  }

  // Admin routes protection: Guard /admin and all subpaths except /admin/login
  if (to.path.startsWith('/admin') && to.name !== 'adminLogin') {
    if (!authStore.isStaff) {
      return next({
        name: 'adminLogin',
        query: { redirect: to.fullPath },
      })
    }
  }

  // Routes requiring customer authentication (e.g. past purchases)
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({
      name: 'login',
      query: { redirect: to.fullPath },
    })
  }

  next()
})

export { router }
export default router
