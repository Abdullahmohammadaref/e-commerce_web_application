---
name: write-spec
description: Author or revise a Karizma specification file in specs/ (a phase or a standalone feature) before any code is written. Use when the user asks to plan, spec, or design a feature/phase, or when work is requested that has no spec yet.
---

# Write a spec (contracts over conversations)

## 1. User-perspective plan first (guide §5.1)
Talk with the user in product language: who uses it, the trigger, the happy path, failure cases,
what "done" looks like on screen. Pull scope from `roadmap.md` and `idea.md`.
Get agreement on this before the technical part.

## 2. Ground it in the code
- `.agents/sources/codebase-map.md` — modify existing assets instead of duplicating them.
- `codegraph_explore` on the areas touched to confirm current names, endpoints, store APIs.
- `stitch-page-map.md` / Stitch skill for the screens in scope.

## 3. Write `specs/phaseXX_<snake_name>.md` matching the existing specs' structure
Look at `specs/phase05_checkout_and_orders.md` as the reference shape:
- Header: Target Phase, Artifact Path, Governing Documents.
- `## 1. Goal & Technical Scope` + `## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios`
- `## 2. Exact File Manifest` — A. Create / B. Modify / C. Delete (real paths; new backend = `backend/src/*.ts`).
- `## 3. Implementation Sequence` — ordered steps.
- `## 4. Verification Plan` — the gate commands + a 60-second human acceptance script.
- `## 5. Negative Constraints (Strict Guardrails)`.
- `## 6. Living Documentation Updates (Post-Verification)` — codebase-map + roadmap.

## 4. Check against the constitution
Bilingual `{ar,en}` data, 0px radius, grounded terminology, guest checkout, pluggable adapters,
in-memory tests only, no new dependencies unless the user approves them.

## 5. Hand back for approval
The spec is not active until the user approves it. Don't start coding in the same breath.
