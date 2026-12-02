---
paths:
  - "frontend/src/**/*.vue"
  - "frontend/src/**/*.ts"
  - "frontend/src/**/*.css"
  - "frontend/src/locales/**"
---

# Frontend UI rules (auto-loaded when touching frontend files)

Full text: `.agents/rules/grounded-terminology.md`, `.agents/rules/no-contracting-or-projects.md`,
`.agents/sources/design-tokens.md`. Read them before writing any user-facing copy or new screen.

- **0px radius everywhere.** No rounded corners, pills, or squircles. Use `--kz-radius-none`.
- **Scoped CSS + CSS variables from `src/assets/main.css`.** No Tailwind, no new UI libraries.
- **Every string bilingual** via `src/locales/translations.ts` (Arabic default, RTL; English LTR).
  Test layouts in both directions — use logical properties (`margin-inline-start`, `inset-inline-end`).
- **Copy is plain retail language** (store like Abyat / Dayzer). Banned: project, project cart, BOQ,
  contracting, showroom, architectural, luminaire, luxury, exclusive, villa owner, lighting engineer.
  Use: cart, wishlist, store/branch, lighting/fixtures, customer, employee, manager.
- Stitch mockups: keep their layout/structure, scrub their copy.
- Pinia stores: `useCartStore`, `useWishlistStore` etc. New stores/types in `.ts`, `<script setup lang="ts">`.
- File starts with the `@component` / `@view` header block (`.agents/rules/file-header-summary.md`).
