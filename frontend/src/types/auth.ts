/**
 * @file auth.ts
 * @description Frontend TypeScript contracts and interfaces for user authentication,
 * Pinia auth state management, client credential payloads, and API auth responses.
 */

export type UserRole = 'customer' | 'employee' | 'manager' | 'admin'

export interface AuthUser {
  _id: string
  name: string
  nameAr?: string
  email: string
  role: UserRole
  phone?: string
}

export interface AuthState {
  user: AuthUser | null
  token: string | null
  guestId: string | null
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name?: string
  nameAr?: string
  email: string
  password: string
  phone?: string
}

export interface PasswordSetupPayload {
  password: string
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

export interface GuestSessionResponse {
  guestId: string
}
