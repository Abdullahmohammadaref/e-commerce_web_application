---
name: implement-phase
description: Implement a Karizma build phase from its spec in specs/ (spec-driven development). Use when the user says "implement phase 06", "continue the project", "start the next phase", or points at a specs/phaseXX file.
---

# Implement a phase from its spec

> Mirror of `.claude/skills/implement-phase/SKILL.md` for Gemini / Antigravity. Keep both in sync.

## 1. Load context (targeted, not a repo scan)
1. `roadmap.md` → find the first phase not marked *(Completed)* unless the user named one.
2. Read that spec in full: `specs/phaseXX_*.md`. It is the contract.
3. Read the governing docs the spec header lists, but only the sections relevant to it
   (`.agents/sources/codebase-map.md` rows for files in the manifest, `design-tokens.md` for UI
   work, `navigation-graph.md` for new routes, `stitch-page-map.md` for screens).
4. Read the current source of every MODIFY file in the manifest before editing it — code has moved
   on since the specs were written (e.g. Phase 05 replaced PayPal and the `purchase*` files).
5. Check `git status` is clean. If not, tell the user before starting.

## 2. Confirm the approach
Before writing code, give the user a short outline: steps in order, any spec ambiguity, any
conflict between the spec and current code. Wait for a go-ahead if anything is ambiguous.

## 3. Build in the spec's Implementation Sequence
- Order: types/contracts → models → services/adapters → controllers/routes → tests →
  frontend stores → views/components.
- Stay inside the File Manifest. Need a file outside it? Stop and ask.
- Follow `.agents/rules/backend.md`, `.agents/rules/frontend-ui.md` and the GEMINI.md invariants.
- Reuse the Phase 05 services instead of re-implementing them: `PaymentService`,
  `ShippingService`, `EmailService`, `AddressLookupService`, `orderStatusService`,
  `stockReservationService`, `ZatcaInvoiceService` (all under `backend/src/services/`).
- Write the phase test suite at `backend/tests/<phase_name>.test.ts` using `setup.ts`, covering
  the spec's acceptance scenarios.
- Run `npm run typecheck --prefix backend` and the backend tests after each backend step.

## 4. Verify
Follow `.agents/skills/verify/SKILL.md`. All green, or report exactly what's red.

## 5. Check & improve
Critique your diff against the spec's Acceptance Criteria and Negative Constraints. Fix real findings.

## 6. Living docs
- `.agents/sources/codebase-map.md`: add/update rows, statuses `[CREATED - PHASE XX]`,
  `[REFACTORED - PHASE XX]`, `[REMOVED - PHASE XX]`.
- `roadmap.md`: mark the phase *(Completed)* with a Status line (test counts, gates passed).

## 7. Hand back
Summarize what changed, gate results, and the human acceptance script from the spec.
Do NOT commit unless asked; suggest `feat(phase-XX): <summary>`.
