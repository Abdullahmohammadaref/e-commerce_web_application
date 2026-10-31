import { createRouter, createWebHistory } from 'vue-router'
import { useAuthenticatedStore } from '@/stores/authenticatedStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Public routes
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/categories',
      name: 'categories',
      component: () => import('@/views/CategoriesView.vue'),
    },
    {
      path: '/categories/:categoryId',
      name: 'category-products',
      component: () => import('@/views/CategoryProductsView.vue'),
    },
    {
      path: '/product/:productId',
      name: 'product',
      component: () => import('@/views/ProductView.vue'),
    },
    {
      path: '/brands',
      name: 'brands',
      component: () => import('@/views/BrandsView.vue'),
    },
    {
      path: '/products',
      name: 'products',
      component: () => import('@/views/ProductsView.vue'),
    },
    {
      path: '/brands/:brandId',
      name: 'brand-products',
      component: () => import('@/views/BrandProductsView.vue'),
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
    // Admin routes
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/admin/AdminView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/categories',
      name: 'categoriesAdmin',
      component: () => import('@/views/admin/categories/CategoriesAdminView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/categories/new',
      name: 'newCategoryAdmin',
      component: () => import('@/views/admin/categories/NewCategoryView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/categories/:categoryId',
      name: 'categoryAdmin',
      component: () => import('@/views/admin/categories/CategoryView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/brands',
      name: 'brandsAdmin',
      component: () => import('@/views/admin/brands/BrandsAdminView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/brands/new',
      name: 'newBrandAdmin',
      component: () => import('@/views/admin/brands/NewBrandView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/brands/:brandId',
      name: 'brandAdmin',
      component: () => import('@/views/admin/brands/BrandView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/products',
      name: 'productsAdmin',
      component: () => import('@/views/admin/products/ProductsAdminView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/products/new',
      name: 'newProductAdmin',
      component: () => import('@/views/admin/products/NewProductView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/admin/products/:productId',
      name: 'productAdmin',
      component: () => import('@/views/admin/products/ProductView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    // Routes requiring authentication
    {
      path: '/cart',
      name: 'cart',
      component: () => import('@/views/CartView.vue'),
      meta: {
        requiresAuth: true,
      },
    },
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

// Route guard to prevent unauthorized access
router.beforeEach((to, from, next) => {
  const authenticator = useAuthenticatedStore()
  if (to.meta.requiresAuth && !authenticator.user) {
    alert('Login required')
    next({ name: 'login' })
  } else {
    if (to.meta.requiresAdmin && !authenticator.user?.isAdmin) {
      alert('Login as admin required')
      next({ name: 'login' })
    } else {
      next()
    }
  }
})

export { router }
export default router
