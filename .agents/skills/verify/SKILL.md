---
name: verify
description: Run the Karizma verification gate (typecheck, lint, format, tests for frontend and backend) and fix failures. Use before declaring any task, feature or phase complete, or when the user asks to check/verify the build.
---

# Verification gate (GEMINI.md §4)

> Mirror of `.claude/skills/verify/SKILL.md` for Gemini / Antigravity. Keep both in sync.

Run from the repo root (PowerShell: chain with `;`, not `&&`). Backend tests are slow on first
run (mongodb-memory-server downloads its binary).

```powershell
npm run typecheck --prefix backend
npm run typecheck --prefix frontend
npm run lint --prefix frontend
npm run format --prefix frontend
npm test --prefix backend
npm test --prefix frontend
```

Notes
- `lint` (`--fix`) and `format` (`--write`) change files. Run them after your edits, then check
  `git status` and keep formatting changes only in files you touched.
- `npm test --prefix frontend` is a placeholder echo — say so; it is not coverage.
- `.vue` files are not type-checked (`vue-tsc` is incompatible with TypeScript 7). Confirm the
  bundle with `npm run build --prefix frontend` after Vue changes.
- Baseline after Phase 05: 105 backend tests across 9 suites.

On failure: fix the root cause (no `any`, `@ts-ignore`, disables, or skipped tests) and re-run.
Never report "done" with a red step. Report one line per step: pass/fail + test counts.
