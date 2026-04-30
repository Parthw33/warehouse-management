---
name: run-unit-tests
description: >-
  Run the full Vitest unit test suite in one step (npm run test). Use when the
  user asks to run all unit tests, verify tests, or check CI locally before a PR.
---

# Run all unit tests

## One command (repo root)

```bash
npm run test
```

Runs **Vitest** once (`vitest run`). This is the full **unit** suite (`**/*.test.ts` / `**/*.test.tsx`); it does **not** run Playwright e2e.

## Related commands

| Command | Purpose |
|---------|---------|
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:coverage` | Vitest with coverage report |
| `npm run test:e2e` | Playwright end-to-end (separate from unit tests) |

## From Cursor / VS Code UI

1. **Command Palette** (`Cmd+Shift+P` / `Ctrl+Shift+P`) → **Tasks: Run Task** → **Run all unit tests**
2. Or **Run Test Task** (if bound) — the default test task runs `npm run test`

Task definition: `.vscode/tasks.json`

## When fixing failures

Re-run `npm run test` after edits until exit code is 0. Prefer fixing the underlying test or code rather than skipping tests without an explicit user request.
