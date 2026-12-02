---
name: stitch
description: Inspect Google Stitch UI mockups for Karizma Middle East (screens, canvas labels, HTML, assets). Use when building or matching a screen to its Stitch design, or when the user mentions Stitch, mockups, or a canvas label like checkout_page.
---

# Stitch connector

The full, maintained recipe lives in `.agents/skills/stitch/SKILL.md` (shared with Gemini).
Read that file now and follow it — project IDs, auth env vars, and the Node fetch recipes are there.

Claude-specific notes
- The `stitch` MCP server in `.mcp.json` is the first choice. If it fails auth, fall back to the
  Node recipe from the shared skill, run with PowerShell env vars set as it shows.
- Put any extractor scripts in `.agents/scratch/`, never in the source tree.
- Stitch copy is AI fluff: keep layout and structure, rewrite text per
  `.agents/rules/grounded-terminology.md`. Map screens via `.agents/sources/stitch-page-map.md`.
