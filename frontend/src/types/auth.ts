/**
 * @file auth.ts
 * @description Frontend TypeScript contracts and interfaces for user authentication,
 * Pinia auth state management, client credential payloads, and API auth responses.
 */

export type UserRole = 'customer' | 'employee' | 'manager' | 'admin'

export interface SavedAddressDto {
  _id?: string
  label?: string
  shortCode?: string
  city: string
  district?: string
  street?: string
  buildingNumber?: string
  postCode?: string
  additionalNumber?: string
  notes?: string
  location?: { lat: number; lng: number } | null
  verification?: 'short_code' | 'search' | 'pin' | 'manual'
  needsReview?: boolean
  isDefault?: boolean
}

export interface AuthUser {
  _id: string
  name: string
  nameAr?: string
  email: string
  role: UserRole
  phone?: string
  isPasswordSet?: boolean
  addresses?: SavedAddressDto[]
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
