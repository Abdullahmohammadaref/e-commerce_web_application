# Technical Specification: Phase 02 — Authentication, Role Security & Guest Session Engine
**Target Phase**: `Phase 02` of 07  
**Artifact Path**: `specs/phase02_auth_and_roles.md`  
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`

---

## 1. Goal & Scope

The goal of Phase 02 is to establish unified, dependable identity management and access control across Karizma Middle East without unnecessary SMS bloat:
1. **Standard Email & Password Authentication**: Reliable, direct customer registration and login with bcrypt password hashing and JWT sessions (zero third-party SMS/OTP carrier dependencies).
2. **Dedicated Staff Portal (`/admin/login`)**: Isolated administrative entrypoint matching Stitch screen `ba6caa08...` for managers and employees, keeping staff authentication completely separate from public customer traffic.
3. **Clean Staff Role Modeling**: Grounded role enum (`customer`, `employee`, `manager`) avoiding pretentious corporate titles, with route protection middleware guarding `/admin/*`.
4. **Guest Checkout Invariant & Seamless Cart Merging**: Anonymous guest session tracking (`guestId`), allowing customers to configure lighting fixtures and add them to cart without an account, with automatic cart merging if they later log in or register.
5. **Password Complexity & Visual Strength Indicator**: Clear password validation (uppercase, lowercase, number, symbol) accompanied by a clean visual strength indicator matching Stitch screen `account password missing state` (`3952015f...`) for registration and post-guest-checkout account claiming.
6. **Reusing & Upgrading Existing Assets**: Elevating existing files (`user.model.js`, `authController.js`, `authRoutes.js`, `authenticatedStore.js`, `LoginView.vue`, `RegisterView.vue`, `AuthForm.vue`) rather than creating redundant duplicates.

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Customer Account Creation & Secure Login
> **As an** everyday retail customer or contractor,  
> **I want** to register and log in quickly with my email and password,  
> **So that** I have a permanent account to track orders and save preferences.

* **Scenario 1.1 (Customer Registration with Complexity Check):**
  * **Given** a user navigates to `http://localhost:5173/login?tab=register` (or `/register`),
  * **When** they fill in their name, email, and a password,
  * **Then** the visual strength indicator displays their password status (requiring uppercase, lowercase, number, and symbol), and submitting creates their account with bcrypt encryption and logs them in.
* **Scenario 1.2 (Customer Login & JWT Issuance):**
  * **Given** an existing customer visits `http://localhost:5173/login`,
  * **When** they enter their email and password,
  * **Then** the server verifies the bcrypt hash, issues a signed JWT token, and the header avatar updates to show their logged-in state.

### User Story 2: Guest Cart Preservation & Automatic Merge
> **As a** shopper who configured fixtures as an unauthenticated guest,  
> **I want** my cart to automatically merge into my account when I sign in or create an account,  
> **So that** I don't lose the fixtures and optical configurations I spent time selecting.

* **Scenario 2.1 (Cart Merging on Login):**
  * **Given** an unauthenticated visitor has 3 lighting products in their guest cart,
  * **When** they navigate to `/login` and successfully authenticate,
  * **Then** the guest cart items are merged directly into their user account, and they are redirected back to their cart or shopping session without data loss.

### User Story 3: Dedicated Staff & Management Access
> **As a** store manager or employee,  
> **I want** to log in through a dedicated administrative portal at `/admin/login`,  
> **So that** staff operations remain completely isolated from public customer shopping.

* **Scenario 3.1 (Staff Login & Role Routing):**
  * **Given** a manager visits `http://localhost:5173/admin/login`,
  * **When** they submit valid staff credentials,
  * **Then** the server issues a JWT with their staff role (`manager` or `employee`) and redirects them to the Admin Dashboard (`/admin`).
* **Scenario 3.2 (Unauthorized Customer Access Rejection):**
  * **Given** a standard customer account attempts to access `http://localhost:5173/admin`,
  * **When** the navigation guard inspects their JWT claims,
  * **Then** access is blocked with a 403 / redirect to `/admin/login`.

### User Story 4: Lead Developer / In-Memory Test Verification
> **As the** project developer running automated tests,  
> **I want** all authentication and role guard tests to execute in-memory using the Phase 01 harness (`backend/tests/setup.ts`),  
> **So that** tests run in $<3$ seconds offline with zero database pollution.

* **Scenario 4.1 (Isolated Auth Test Suite):**
  * **Given** the developer runs `npm test --prefix backend`,
  * **When** Vitest executes `backend/tests/auth.test.ts`,
  * **Then** tests verify password hashing, JWT generation, role protection, and guest session handling against the ephemeral MongoDB instance, passing with 0 errors.

---

## 2. Exact File Manifest

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/auth.ts` | Strict TypeScript contracts for User, Roles, Auth Payloads, JWT Claims, and Session DTOs. |
| `backend/src/middlewares/authMiddleware.ts` | JWT validation, role authorization guards (`requireAuth`, `requireStaff`, `requireManager`). |
| `backend/src/middlewares/guestSession.ts` | HMAC-signed anonymous guest session generator and cookie/header parser (`guestId`). |
| `backend/tests/auth.test.ts` | Automated in-memory test suite verifying bcrypt hashing, JWT issuance, role guards, and guest tokens. |
| `frontend/src/types/auth.ts` | Client-side TypeScript interfaces for User, Session, Login Credentials, and Role getters. |
| `frontend/src/views/admin/AdminLoginView.vue` | Dedicated administrative login portal (`ba6caa08...`) with clean obsidian styling. |
| `frontend/src/components/account/PasswordSetupModal.vue` | Modal dialog (`3952015f...`) with visual strength indicator for post-guest-checkout account claiming. |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `backend/models/user.model.js` | **Upgrade Model**: Add `name`, `email` (unique index), `role` (`'customer' | 'employee' | 'manager'`), phone, address subdocuments, while preserving `isAdmin` getter for backwards compatibility. |
| `backend/controllers/authController.js` | **Upgrade Controller**: Refactor to support JWT issuance, email/password validation via bcrypt, staff login endpoint, and guest session endpoint. |
| `backend/routes/authRoutes.js` | **Upgrade Routes**: Mount clean endpoints: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/admin-login`, `GET /api/auth/guest-session`, `POST /api/auth/set-password`. |
| `backend/index.js` | Mount `guestSession` middleware globally so every incoming request carries a valid session context. |
| `frontend/src/stores/authenticatedStore.js` | **Upgrade Store to TypeScript (`authStore.ts`)**: Replace untyped localStorage store with strict Pinia store managing token, user, role getters (`isStaff`, `isManager`), guest ID, and cart merging. |
| `frontend/src/components/AuthForm.vue` | **Upgrade Component**: Rebuild into Stitch split 50/50 customer portal (`cd9ea5a7...`): tabbed `[ Sign In ]` $\leftrightarrow$ `[ Create Account ]`, email/password inputs, visual password strength indicator, and "Continue as Guest" link. |
| `frontend/src/views/LoginView.vue` | **Upgrade View**: Mounts upgraded `AuthForm.vue` defaulting to the "Sign In" tab. |
| `frontend/src/views/RegisterView.vue` | **Upgrade View**: Mounts upgraded `AuthForm.vue` defaulting to the "Create Account" tab. |
| `frontend/src/router/index.js` | Add navigation guards: protect `/admin/*` routes (redirect unauthorized visitors to `/admin/login`), and initialize guest session on first route transition. |

### C. Files to Delete:
* **None**. Existing files are upgraded in-place without duplicate files or broken imports.

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & User Schema Evolution
1. Create `backend/src/types/auth.ts`:
   * Role type: `export type UserRole = 'customer' | 'employee' | 'manager';`
   * User interface: `IUser` (`_id`, `name`, `email`, `password`, `role`, `phone`, `createdAt`, `updatedAt`).
   * DTOs: `RegisterUserDto`, `LoginUserDto`, `AdminLoginDto`, `SetPasswordDto`.
2. Upgrade `backend/models/user.model.js`:
   * Add `email`: String, required, unique, lowercase, trimmed.
   * Add `name`: String, required.
   * Add `role`: String, enum `['customer', 'employee', 'manager']`, default `'customer'`.
   * Add `phone`: String, optional.
   * Virtual getter: `userSchema.virtual('isAdmin').get(function() { return this.role === 'manager'; });` (guarantees backwards compatibility with any existing university code).

### Step 2: Guest Session Middleware & JWT Auth Middleware
1. Create `backend/src/middlewares/guestSession.ts`:
   * Inspects `x-guest-session` header or `kz_guest_session` cookie.
   * If missing or invalid, generates a cryptographically random UUID v4 signed with `SESSION_SECRET`.
   * Attaches `req.guestId` to Express Request and sends cookie/header in response.
2. Create `backend/src/middlewares/authMiddleware.ts`:
   * `requireAuth`: Verifies JWT from `Authorization: Bearer <token>` or cookie. Attaches `req.user` (`userId`, `role`).
   * `requireStaff`: Verifies `['employee', 'manager'].includes(req.user.role)`.
   * `requireManager`: Verifies `req.user.role === 'manager'`.

### Step 3: Upgrade Auth Controller & Routes
1. Upgrade `backend/controllers/authController.js`:
   * `registerUser`: Validates input, hashes password with `bcrypt.hash(pwd, 10)`, saves user with `role: 'customer'`, issues JWT token with 7-day expiry.
   * `loginUser`: Finds user by email, compares bcrypt hash, returns `{ token, user: { _id, name, email, role } }`.
   * `adminLogin`: Validates staff credentials, verifies `role === 'employee' || role === 'manager'`, issues staff JWT token.
   * `getGuestSession`: Returns `{ guestId: req.guestId }`.
   * `setPassword`: Allows authenticated guest or user to update/set password with complexity validation.
2. Upgrade `backend/routes/authRoutes.js`:
   * Mount all endpoints cleanly under `/api/auth/`.

### Step 4: Frontend State Architecture (`authStore.ts`)
1. Create `frontend/src/types/auth.ts`:
   * Client interfaces: `AuthUser`, `AuthState`, `LoginPayload`, `RegisterPayload`.
2. Create `frontend/src/stores/authStore.ts`:
   * Reactive state: `user: ref<AuthUser | null>`, `token: ref<string | null>`, `guestId: ref<string | null>`.
   * Getters:
     * `isAuthenticated`: `computed(() => !!token.value && !!user.value)`
     * `isManager`: `computed(() => user.value?.role === 'manager')`
     * `isStaff`: `computed(() => ['employee', 'manager'].includes(user.value?.role || ''))`
     * `activeIdentity`: `computed(() => user.value?.email || guestId.value)`
   * Actions:
     * `register(payload)`: Calls `/api/auth/register`, sets user & token, triggers cart merge.
     * `login(payload)`: Calls `/api/auth/login`, sets user & token, triggers cart merge.
     * `adminLogin(payload)`: Calls `/api/auth/admin-login`, sets staff user & token.
     * `initGuestSession()`: Fetches or creates guest session on app startup.
     * `logout()`: Clears token, user, and redirects to home.
3. Update `frontend/src/stores/authenticatedStore.js`:
   * Re-export `useAuthStore` to ensure legacy university imports continue working with zero breaking changes.

### Step 5: Split 50/50 Auth Portal & Dedicated Admin Login View
1. **Split 50/50 Customer Auth Portal** (`frontend/src/components/AuthForm.vue`):
   * Desktop ($>1024\text{px}$): 50% left lighting showcase visual with Karizma branding; 50% right clean obsidian form container.
   * Mobile ($\le 1024\text{px}$): Full-width single column.
   * Tabbed selector: **[ Sign In ]** $\leftrightarrow$ **[ Create Account ]**.
   * Form fields: Name (registration only), Email address, Password.
   * **Password Strength Indicator**: Live visual bars indicating:
     * Uppercase letter
     * Lowercase letter
     * Number
     * Symbol
   * Guest bypass link: *"Continue as Guest to Catalogue →"*.
2. **Views Alignment** (`LoginView.vue` and `RegisterView.vue`):
   * `LoginView.vue` mounts `AuthForm.vue` with `defaultTab="login"`.
   * `RegisterView.vue` mounts `AuthForm.vue` with `defaultTab="register"`.
3. **Dedicated Admin Portal Login** (`frontend/src/views/admin/AdminLoginView.vue`):
   * Minimalist, focused obsidian canvas (`#121110`) with champagne gold border (`#c5a880`) matching Stitch `ba6caa08...`.
   * Email/Username + Password inputs.
   * Badge indicator: *"Staff Management Access"*.
   * Submitting authenticates staff and routes directly to `/admin`.
4. **Password Setup Modal** (`frontend/src/components/account/PasswordSetupModal.vue`):
   * Clean modal dialog matching Stitch `3952015f...` for setting a password after guest checkout.
5. **Router Navigation Guards** (`frontend/src/router/index.js`):
   * Protecting `/admin/*`: Checks `authStore.isStaff`. If not authenticated, redirects to `/admin/login?redirect=...`.
   * Initializing guest session on app mount.

### Step 6: Update Living Documentation & Codebase Map
1. Update `codebase-map.md`:
   * Change status of Phase 02 assets (`user.model.js`, `authRoutes.js`, `authController.js`, `authenticatedStore.js`, `LoginView.vue`, `RegisterView.vue`, `AuthForm.vue`) from `[BASELINE]` to `[REFACTORED - PHASE 02]`.

---

## 4. Strict TypeScript Contracts & Data Models

```typescript
// backend/src/types/auth.ts & frontend/src/types/auth.ts

export type UserRole = 'customer' | 'employee' | 'manager';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  token: string;
  user: {
    _id: string;
    name: string;
    email: string;
    role: UserRole;
  };
}

export interface GuestSessionResponse {
  guestId: string;
}
```

---

## 5. Dual-Tier Verification Gates

### Tier 1: Machine Verification Gate
```powershell
# 1. Typecheck frontend & backend
npm run typecheck --prefix frontend
npm run typecheck --prefix backend

# 2. Automated Test Suite (Isolated In-Memory Harness extending setup.ts)
npm test --prefix backend backend/tests/auth.test.ts
```
* **Success Criteria**:
  * Vitest reuses `backend/tests/setup.ts` to spin up ephemeral MongoDB.
  * Asserts bcrypt password hashing, JWT signing, and role protection.
  * Customer token accessing `/api/admin/metrics` receives `403 Forbidden`.
  * Staff token accessing `/api/admin/metrics` receives `200 OK`.
  * TypeScript passes with 0 diagnostic errors.

### Tier 2: 60-Second Human Acceptance Script
1. Run `npm run dev --prefix frontend` and open `http://localhost:5173/login`.
2. **Customer Registration**:
   * Switch to "Create Account" tab.
   * Type email `tariq@example.com` and password `Abc123!`.
   * Verify the visual strength indicator marks all criteria (upper, lower, number, symbol).
   * Click Register $\rightarrow$ user is created, token saved, avatar in header updates.
3. **Guest Bypass Check**:
   * Open an incognito window at `http://localhost:5173/login`.
   * Click *"Continue as Guest to Catalogue →"* $\rightarrow$ smoothly navigates to `/catalogue` with anonymous `guestId` active.
4. **Dedicated Admin Login & Security Guard**:
   * In incognito, navigate directly to `http://localhost:5173/admin` $\rightarrow$ automatically redirected to `/admin/login`.
   * Enter manager credentials $\rightarrow$ successfully logs in and enters `/admin`.
   * Enter customer credentials at `/admin/login` $\rightarrow$ rejected with *"Access restricted to staff accounts"*.

---

## 6. Negative Constraints (Strict Guardrails)
* **NO Third-Party SMS/OTP Gateways**: Authentication is strictly Email & Password.
* **NO Pretentious Corporate Titles**: Roles are strictly `customer`, `employee`, and `manager`.
* **NO Database Pollution**: Tests must strictly use the in-memory MongoDB runner.
* **NO Discarding Existing Files**: Upgrades `user.model.js`, `authController.js`, `LoginView.vue`, `RegisterView.vue`, and `AuthForm.vue` in-place.
