/**
 * @file authStore.ts
 * @description Pinia central authentication store managing logged-in user profile, JWT auth tokens,
 * RBAC role permissions (isStaff, isManager, isAdmin), guest session synchronization, and
 * guest-checkout account claim links.
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AuthUser, LoginPayload, RegisterPayload, AuthResponse } from '@/types/auth'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem('user')
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match?.[2] ? decodeURIComponent(match[2]) : null
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(getStoredUser())
  const token = ref<string | null>(localStorage.getItem('kz_token'))
  const guestId = ref<string | null>(localStorage.getItem('kz_guest_id'))

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isManager = computed(() => ['manager', 'admin'].includes(user.value?.role || ''))
  const isStaff = computed(() => ['employee', 'manager', 'admin'].includes(user.value?.role || ''))
  const activeIdentity = computed(() => user.value?.email || guestId.value || 'guest')

  function setAuth(userData: AuthUser, authToken: string) {
    user.value = userData
    token.value = authToken
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('kz_token', authToken)
  }

  /**
   * Universal login action
   * Supports both (payload: LoginPayload) and legacy (userObject: AuthUser)
   */
  async function login(arg: LoginPayload | AuthUser): Promise<AuthUser> {
    // Support passing an existing user object directly
    if ('_id' in arg || ('role' in arg && !('password' in arg))) {
      const u = arg as AuthUser
      user.value = u
      localStorage.setItem('user', JSON.stringify(u))
      return u
    }

    const payload = arg as LoginPayload
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(guestId.value ? { 'x-guest-session': guestId.value } : {}),
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || 'Login failed')
    }

    const authRes = data as AuthResponse
    setAuth(authRes.user, authRes.token)
    return authRes.user
  }

  /**
   * Customer Registration
   */
  async function register(payload: RegisterPayload): Promise<AuthUser> {
    const response = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(guestId.value ? { 'x-guest-session': guestId.value } : {}),
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || 'Registration failed')
    }

    const authRes = data as AuthResponse
    setAuth(authRes.user, authRes.token)
    return authRes.user
  }

  /**
   * Dedicated Staff Portal Login
   */
  async function adminLogin(payload: LoginPayload): Promise<AuthUser> {
    const response = await fetch(`${API_BASE}/api/auth/admin-login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || 'Administrative authentication failed')
    }

    const authRes = data as AuthResponse
    setAuth(authRes.user, authRes.token)
    return authRes.user
  }

  /**
   * Initialize or restore anonymous guest session silently from cookies or storage
   */
  async function initGuestSession(): Promise<string> {
    if (guestId.value) {
      return guestId.value
    }

    // 1. Try reading signed cookie set by backend middleware
    const cookieToken = getCookie('kz_guest_session')
    if (cookieToken) {
      guestId.value = cookieToken
      localStorage.setItem('kz_guest_id', cookieToken)
      return cookieToken
    }

    // 2. Try localStorage
    const stored = localStorage.getItem('kz_guest_id')
    if (stored) {
      guestId.value = stored
      return stored
    }

    // 3. Fallback client-generated guest ID until backend sets cookie on first call
    const fallbackId = `guest_${Math.random().toString(36).substring(2, 12)}`
    guestId.value = fallbackId
    localStorage.setItem('kz_guest_id', fallbackId)
    return fallbackId
  }

  /**
   * Set or update password
   */
  async function setPassword(password: string): Promise<void> {
    if (!token.value) {
      throw new Error('Authentication required')
    }

    const response = await fetch(`${API_BASE}/api/auth/set-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.value}`,
      },
      body: JSON.stringify({ password }),
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update password')
    }

    if (data.user) {
      user.value = data.user
      localStorage.setItem('user', JSON.stringify(data.user))
    }
  }

  /**
   * Refreshes authenticated user profile from backend
   */
  async function fetchCurrentUser(): Promise<AuthUser | null> {
    if (!token.value) return null
    try {
      const response = await fetch(`${API_BASE}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      })
      if (!response.ok) return null
      const data = await response.json()
      if (data.user) {
        user.value = data.user
        localStorage.setItem('user', JSON.stringify(data.user))
        return data.user as AuthUser
      }
    } catch {
      // Keep cached user if network unavailable
    }
    return user.value
  }

  /**
   * Updates authenticated user bilingual display name
   */
  async function updateProfile(payload: { name: string; nameAr?: string }): Promise<AuthUser> {
    if (!token.value) {
      throw new Error('Authentication required')
    }
    const response = await fetch(`${API_BASE}/api/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.value}`,
      },
      body: JSON.stringify(payload),
    })
    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update profile')
    }
    if (data.user) {
      user.value = data.user
      localStorage.setItem('user', JSON.stringify(data.user))
    }
    return data.user as AuthUser
  }

  /**
   * Phase 05: activates a passwordless guest-checkout account from its single-use claim link
   * and signs the shopper in.
   */
  async function claimAccount(claimToken: string, password: string): Promise<AuthUser> {
    const response = await fetch(`${API_BASE}/api/auth/claim-account`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(guestId.value ? { 'x-guest-session': guestId.value } : {}),
      },
      body: JSON.stringify({ token: claimToken, password }),
    })
    const data = await response.json()
    if (!response.ok) {
      const error = new Error(data.message || 'Could not set the password') as Error & {
        code?: string
      }
      error.code = data.code
      throw error
    }
    const authRes = data as AuthResponse
    setAuth(authRes.user, authRes.token)
    return authRes.user
  }

  /**
   * Phase 05: asks for a fresh claim link. The server answers the same way for every email.
   */
  async function resendClaim(email: string): Promise<string> {
    const response = await fetch(`${API_BASE}/api/auth/claim-account/resend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || 'Could not send the link')
    }
    return String(data.message || '')
  }

  function captureGuestSession(res: Response): void {
    const headerToken = res.headers.get('x-guest-session')
    if (headerToken && headerToken.includes('.')) {
      guestId.value = headerToken
      localStorage.setItem('kz_guest_id', headerToken)
    }
  }

  function getSessionHeaders(includeJson = false): Record<string, string> {
    const headers: Record<string, string> = {}
    if (includeJson) {
      headers['Content-Type'] = 'application/json'
    }
    if (token.value) {
      headers['Authorization'] = `Bearer ${token.value}`
    }
    if (guestId.value && guestId.value.includes('.')) {
      headers['x-guest-session'] = guestId.value
    }
    return headers
  }

  /**
   * Sign out
   */
  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('user')
    localStorage.removeItem('kz_token')
  }

  return {
    user,
    token,
    guestId,
    isAuthenticated,
    isAdmin,
    isManager,
    isStaff,
    activeIdentity,
    setAuth,
    login,
    register,
    adminLogin,
    initGuestSession,
    captureGuestSession,
    getSessionHeaders,
    setPassword,
    fetchCurrentUser,
    updateProfile,
    claimAccount,
    resendClaim,
    logout,
  }
})
