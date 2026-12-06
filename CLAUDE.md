# CLAUDE.md — Karizma Middle East

`GEMINI.md` is the **single source of truth** for this repo's constitution (stack, invariants,
testing isolation, verification gate, hygiene rules). It is shared with the Gemini / Antigravity
agent, so edit rules THERE, not here. This file only adds what Claude Code needs on top.

@GEMINI.md

---

## Claude-specific addenda

### Where things are (read on demand, not up front)
| Need | File |
| :--- | :--- |
| What we're building & why | `idea.md` |
| Phase status + scope of every phase | `roadmap.md` |
| The spec for the current phase | `specs/phaseXX_*.md` (contract for the work) |
| What files exist + their phase status | `.agents/sources/codebase-map.md` |
| Colors, spacing, type tokens | `.agents/sources/design-tokens.md` + `frontend/src/assets/main.css` |
| Routes & page-to-page flows | `.agents/sources/navigation-graph.md` |
| Stitch screen → route/phase mapping | `.agents/sources/stitch-page-map.md`, `stitch-master-spec.md` |
| Copy / naming rules (full text) | `.agents/rules/grounded-terminology.md`, `no-contracting-or-projects.md` |
| File header format | `.agents/rules/file-header-summary.md` |
| Saudi National Address (SPL) API | `.agents/sources/national-address-api.md` (skill: `saudi-national-address`) |
| Payment/shipping provider research, fees, Moyasar + OTO API names | `.agents/sources/provider-research-2026-11.md` |

### Code navigation
- `.codegraph/` exists → use `codegraph_explore` before Grep/Read for code questions.
- `graphify` MCP (see `.mcp.json`) serves `graphify-out/graph.json` — a doc+code knowledge graph.
  It is a snapshot; rebuild with graphify when it looks stale, and prefer codegraph for live code.

### Workflow (spec-driven — see the `implement-phase` / `write-spec` skills)
1. No feature work without a spec in `specs/`. If none exists, write one first (`write-spec`) and
   get the user's approval before coding.
2. Stay inside the spec's **File Manifest**. Anything outside it → stop and ask.
3. Unrelated bug found mid-phase → note it, don't fix it inside the feature diff (split out).
4. Run the verification gate (`verify` skill) before saying anything is done. Report failures honestly.
5. After verification: update `codebase-map.md` statuses and the `roadmap.md` phase status.
6. Never commit or push unless the user asks. Commit style: `feat(phase-0X): …`.
7. If the user corrects a general project standard, propose adding it to `GEMINI.md` so both
   agents learn it (guide §6.5 "Adapt Project Context").

### Facts that override older docs
- RBAC is **4-tier**: `customer`, `employee`, `manager`, `admin` (implemented in Phase 02).
  GEMINI.md §2.7 lists three; `admin` is real and stays. Don't invent other roles.
- Backend is mixed: legacy `.js` in `backend/{controllers,models,routes,services,utils}`; all NEW
  backend code is `.ts` under `backend/src/`. Frontend new stores/types are `.ts`.
- Frontend has no real test suite yet (`npm test --prefix frontend` is a no-op echo).
- `npm run lint` / `format` in `frontend/` run with `--fix` / `--write` — they modify files.
- Dev ports: backend `PORT=5025` (see `backend/.env.example`), frontend Vite default.
- Scratch files go in `.agents/scratch/` (gitignored), never in the source tree.

### Mirrors for Gemini
Skills and rules under `.claude/skills/` and `.claude/rules/` have Gemini copies in
`.agents/skills/` and `.agents/rules/`. When you change one, update its mirror.

### Shell
Windows + PowerShell primary. In PowerShell chain with `;` / `if ($?)`, not `&&`.
