# Frontend UI rules (apply when touching `frontend/src/**`)

> Mirror of `.claude/rules/frontend-ui.md` for Gemini / Antigravity. Keep both in sync.

Full text: `.agents/rules/grounded-terminology.md`, `.agents/rules/no-contracting-or-projects.md`,
`.agents/sources/design-tokens.md`. Read them before writing user-facing copy or a new screen.

- **0px radius everywhere.** No rounded corners, pills, or squircles. Use `--kz-radius-none`.
- **Scoped CSS + CSS variables from `src/assets/main.css`.** No Tailwind, no new UI libraries.
- **Every string bilingual** via `src/locales/translations.ts` (Arabic default, RTL; English LTR).
  Use logical properties (`margin-inline-start`, `inset-inline-end`) and check both directions.
- **Plain retail copy** (a store like Abyat / Dayzer). Banned: project, project cart, BOQ,
  contracting, showroom, architectural, luminaire, luxury, exclusive, villa owner, lighting engineer.
  Use: cart, wishlist, store/branch, lighting/fixtures, customer, employee, manager.
- Stitch mockups: keep their layout/structure, scrub their copy.
- Pinia stores (`useCartStore`, `useWishlistStore`, `useCheckoutStore`, …). New stores/types in
  `.ts`; components use `<script setup lang="ts">`.
- File starts with the `@component` / `@view` header block (`.agents/rules/file-header-summary.md`).
