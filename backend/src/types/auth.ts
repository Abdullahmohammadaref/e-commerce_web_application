/**
 * @file auth.ts
 * @description Server-side TypeScript type definitions for authentication,
 * 4-tier RBAC user roles, JWT token claims, and auth request/response DTOs.
 */

export type UserRole = 'customer' | 'employee' | 'manager' | 'admin';

export interface SavedAddressDto {
  _id?: string;
  label?: string;
  shortCode?: string;
  city: string;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  notes?: string;
  location?: { lat: number; lng: number } | null;
  verification?: 'short_code' | 'search' | 'pin' | 'manual';
  needsReview?: boolean;
  isDefault?: boolean;
}

export interface IUser {
  _id: string;
  name: string;
  nameAr?: string;
  email: string;
  password?: string;
  isPasswordSet?: boolean;
  role: UserRole;
  phone?: string;
  addresses?: SavedAddressDto[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface JwtUserPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface RegisterUserDto {
  name: string;
  nameAr?: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginUserDto {
  email: string;
  password: string;
}

export interface AdminLoginDto {
  email: string;
  password: string;
}

export interface SetPasswordDto {
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    _id: string;
    name: string;
    nameAr?: string;
    email: string;
    role: UserRole;
    phone?: string;
    isPasswordSet?: boolean;
    addresses?: SavedAddressDto[];
  };
}

export interface GuestSessionResponse {
  guestId: string;
}
