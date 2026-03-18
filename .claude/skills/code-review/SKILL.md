# Skill: Code Review — Task Manager API

Run this checklist when reviewing any file in this project.
Output format: `[SEVERITY] file:line — description`
Severity levels: `CRITICAL` | `WARNING` | `SUGGESTION`

---

## Generic Checks (all files)

### Security
- [ ] No hardcoded secrets, API keys, or passwords
- [ ] Error responses never expose stack traces or internal error messages
- [ ] No user input passed directly to `eval()` or dynamic imports

### Code Quality
- [ ] No dead code or commented-out blocks
- [ ] No magic strings — use named constants
- [ ] Functions do one thing (single responsibility)

### Error Handling
- [ ] All async operations wrapped in try/catch
- [ ] All error paths return meaningful messages (not just "Error")

---

## Next.js Route Files (app/api/**/route.js)

- [ ] Exports only named functions: `GET`, `POST`, `PUT`, `DELETE` (not default export)
- [ ] Uses Web `Response` API — NOT `res.json()` (that's the Pages Router, not App Router)
- [ ] Uses `respond.js` helpers — no raw `new Response(...)` in route files
- [ ] No business logic — route files call handlers and return responses only
- [ ] No direct `taskStore` imports — always calls through handlers

### Example of CORRECT route file pattern:
```js
import { listTasks } from '../../../src/api/handlers/tasks.js'
import { ok, serverError } from '../../../src/api/lib/respond.js'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const result = listTasks(searchParams)
    return ok(result.data)
  } catch {
    return serverError()
  }
}
```

---

## Handler Files (src/api/handlers/tasks.js)

- [ ] `VALID_STATUSES` and `VALID_PRIORITIES` defined as constants at top of file
- [ ] Validates `title` is non-empty string before creating or updating
- [ ] Validates enum fields (`status`, `priority`) against the constants — not inline strings
- [ ] Returns `{ data: Task }` on success — NOT a `Response` object
- [ ] Returns `{ error: string, status: number }` on failure — NOT a `Response` object
- [ ] `updateTask` accepts partial updates — only provided fields change
- [ ] `dueDate` validated as parseable date if provided

---

## Persistence Layer (src/persistence/taskStore.js)

- [ ] All store access goes through exported functions — no external Map manipulation
- [ ] `getTaskById` returns `null` when not found (does NOT throw)
- [ ] `updateTask` preserves `id` and `createdAt` immutability
- [ ] `resetStore()` is not called from any production code path
- [ ] `updatedAt` is set to `new Date().toISOString()` on every `updateTask` call

---

## Task Domain Rules

- `status` valid values: `todo`, `in-progress`, `done` (note the hyphen in `in-progress`)
- `priority` valid values: `low`, `medium`, `high`
- `title` is always required on create; optional but non-empty on update
- `id` and `createdAt` are immutable — no update operation should change them
- Response envelope is always `{ success: true, data }` or `{ success: false, error }`
