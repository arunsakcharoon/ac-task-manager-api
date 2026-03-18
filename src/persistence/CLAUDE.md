# Persistence Layer — Claude Context

This module owns all data storage for the Task Manager API. Currently implemented as an
in-memory `Map` (zero dependencies, instant setup). The exported function signatures are
identical to what a real database layer would expose — swapping `taskStore.js` for a DB
implementation requires **zero changes** outside this folder.

## Exports from `taskStore.js`

| Function | Signature | Returns |
|---|---|---|
| `getAllTasks` | `(filters?)` | `Task[]` |
| `getTaskById` | `(id: string)` | `Task \| null` |
| `createTask` | `(data: Partial<Task>)` | `Task` |
| `updateTask` | `(id: string, updates: Partial<Task>)` | `Task \| null` |
| `deleteTask` | `(id: string)` | `boolean` |
| `resetStore` | `()` | `void` |

## Task Schema

```
id          string   UUID (crypto.randomUUID())  — auto-generated, immutable
title       string   required, non-empty
description string   optional, null by default
status      string   todo | in-progress | done    — default: todo
priority    string   low | medium | high          — default: medium
dueDate     string   ISO 8601 date string, optional, null by default
createdAt   string   ISO datetime — auto-set on create, immutable
updatedAt   string   ISO datetime — auto-updated on every modification
```

## Rules

1. **Never access the Map directly** from outside this file. Always call the exported functions.
2. **Return null, don't throw**, when a task is not found (`getTaskById`, `updateTask`).
3. **Throw for unexpected errors** (e.g., store corruption) — the handler layer catches these.
4. **`resetStore()` is for seed scripts only** — never call it from production API code.
5. `id` and `createdAt` are **immutable** — `updateTask` enforces this regardless of what `updates` contains.

## Replacing with a Real Database

To swap in a real database (Vercel KV, Supabase, PlanetScale, etc.):
- Replace `taskStore.js` with a new implementation that exports the same function signatures
- No other files need to change
- Run `npm run health` after the swap to confirm the API still works end-to-end
