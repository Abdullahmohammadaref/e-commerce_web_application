---
name: verify
description: Run the Karizma autonomous verification gate (typecheck, lint, format, tests for frontend and backend) and fix failures. Use before declaring any task, feature or phase complete, or when the user asks to check/verify the build.
---

# Verification gate (GEMINI.md §4)

Run from the repo root. Backend tests take a while on first run (mongodb-memory-server binary).

```powershell
npm run typecheck --prefix backend
npm run typecheck --prefix frontend
npm run lint --prefix frontend
npm run format --prefix frontend
npm test --prefix backend
npm test --prefix frontend
```

Notes
- `lint` runs oxlint/eslint with `--fix` and `format` runs prettier `--write` on `frontend/src/`:
  they change files. Run them only after your own edits are in, then check `git status` so you
  only keep formatting changes in files you touched (minimal-diff rule). If they reformat files
  outside your change, tell the user rather than silently keeping or reverting them.
- `npm test --prefix frontend` is currently a placeholder echo — say so; it is not coverage.
- Optionally confirm the bundle: `npm run build --prefix frontend`.

On failure: diagnose and fix the root cause (no `any`, `@ts-ignore`, disables, or skipped tests),
then re-run the failing step. Never report "done" with a red step; report the exact output instead.

Report format: one line per step — pass/fail, test counts for backend (e.g. "63 passed, 6 suites").
