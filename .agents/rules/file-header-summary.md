# File Header Summary Invariant (Rule)

Every code file in this repository (`.ts`, `.js`, `.vue`) MUST begin with a concise 2-3 line documentation block at the very top.

## Format Guidelines

### For TypeScript / JavaScript (`.ts`, `.js`):
```typescript
/**
 * @file <filename>
 * @description <Concise 1-2 sentence description explaining what this file does,
 * its role in the architecture, and its primary responsibilities.>
 */
```

### For Vue Single File Components (`.vue`):
```html
<!--
  @component <ComponentName> (or @view <ViewName>)
  @description <Concise 1-2 sentence description of UI responsibility,
  key interactions, and styling standard (e.g. 90-degree geometric edges).>
-->
```

## Why This Rule Exists
1. **Immediate Reviewability**: Human developers and reviewers can immediately open any file and know its purpose in 3 seconds without parsing code.
2. **Multi-Agent Alignment**: Any future AI agent or subagent working on subsequent phases can instantly understand the architectural boundary of the file.
3. **Zero Ambiguity**: Clarifies whether a file belongs to the database layer, API router, state management, or UI presentation.
