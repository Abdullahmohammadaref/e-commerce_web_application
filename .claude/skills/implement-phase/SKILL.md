---
name: implement-phase
description: Implement a Karizma build phase from its spec in specs/ (spec-driven development). Use when the user says "implement phase 05", "continue the project", "start the next phase", or points at a specs/phaseXX file.
---

# Implement a phase from its spec

## 1. Load context (targeted, not a repo scan)
1. `roadmap.md` → find the first phase not marked *(Completed)* unless the user named one.
2. Read that spec in full: `specs/phaseXX_*.md`. It is the contract.
3. Read the governing docs the spec header lists, but only the sections relevant to it
   (`codebase-map.md` rows for files in the manifest, `design-tokens.md` for UI work,
   `navigation-graph.md` for new routes, `stitch-page-map.md` for screens).
4. For each MODIFY file in the manifest, pull its current source via `codegraph_explore`.
5. Check `git status` is clean. If not, tell the user before starting.

## 2. Confirm the approach (minimal probing, guide §4.6)
Before writing code, give the user a short outline: steps in order, any spec ambiguity,
any conflict between the spec and current code (code has moved on since specs were written).
Wait for a go-ahead if anything is ambiguous; otherwise proceed.

## 3. Build in the spec's Implementation Sequence
- Work step by step: types/contracts → models → services/adapters → controllers/routes →
  tests → frontend stores → views/components.
- Stay inside the File Manifest. Need a file outside it? Stop and ask.
- Follow `.claude/rules/*` (backend / frontend-ui) and GEMINI.md invariants.
- Write the phase test suite at `backend/tests/<phase_name>.test.ts` using `setup.ts`, covering the
  spec's acceptance scenarios / user stories.
- Run `npm run typecheck --prefix backend` and the backend tests after each backend step,
  not only at the end.

## 4. Verify
Run the `verify` skill. All green, or report exactly what's red.

## 5. Check & improve
Critique your diff against the spec's Acceptance Criteria and Negative Constraints. Optionally
launch the `spec-reviewer` subagent on the diff for an independent review. Fix real findings.

## 6. Living docs (spec's "Living Documentation Updates" step)
- `.agents/sources/codebase-map.md`: add/update rows, statuses `[CREATED - PHASE XX]`,
  `[REFACTORED - PHASE XX]`, `[REMOVED - PHASE XX]`.
- `roadmap.md`: mark the phase *(Completed)* with a Status line (test counts, gates passed).

## 7. Hand back
Summarize what changed, gate results, and the 60-second human acceptance script from the spec
for the user to click through. Do NOT commit unless asked; suggest the message
`feat(phase-XX): <summary>`.
