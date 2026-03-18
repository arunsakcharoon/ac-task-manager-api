# Skill: Refactor — Task Manager API

Apply these patterns when refactoring any file in this project.
Output format: `[TYPE] file:line-range — description`
Types: `EXTRACT` | `RENAME` | `DRY` | `SIMPLIFY` | `MOVE`

---

## Generic Patterns (all files)

### Extract Functions
If a block of code is used more than once or exceeds ~10 lines, extract it into a named function.

### DRY — Don't Repeat Yourself
If you see the same logic in two places, extract it. Common candidates in this project:
- Enum validation (checking if a value is in `VALID_STATUSES` or `VALID_PRIORITIES`)
- Response construction patterns in route files

### Magic Values → Named Constants
Replace inline strings and numbers with named constants:

```js
// WRONG
if (body.status !== 'todo' && body.status !== 'in-progress' && body.status !== 'done') { ... }

// CORRECT — VALID_STATUSES is already defined at the top of handlers/tasks.js
if (!VALID_STATUSES.includes(body.status)) { ... }
```

### Naming Conventions

| Context | Correct | Incorrect |
|---|---|---|
| Task primary key | `taskId` or `id` | `task`, `key`, `pk` |
| Store Map variable | `store` | `db`, `cache`, `data` |
| Timestamp fields | `createdAt`, `updatedAt` | `created`, `timestamp`, `date` |
| Handler return (success) | `{ data: ... }` | `{ result: ... }`, `{ task: ... }` |
| Handler return (error) | `{ error: string, status: number }` | `{ message: ... }`, `{ err: ... }` |

---

## Route File Refactors (app/api/**/route.js)

### Move logic to handlers
If you find validation or business logic in a route file, move it to `src/api/handlers/tasks.js`:

```js
// WRONG — validation in route file
export async function POST(request) {
  const body = await request.json()
  if (!body.title) return badRequest('title required') // ← this belongs in the handler
  ...
}

// CORRECT — route calls handler, handler validates
export async function POST(request) {
  const body = await request.json().catch(() => null)
  if (!body) return badRequest('Request body must be a JSON object')
  const result = createTask(body)               // handler validates title
  if (result.error) return badRequest(result.error)
  return created(result.data)
}
```

---

## Handler Refactors (src/api/handlers/tasks.js)

### Validation helper extraction
If similar validation logic appears for multiple fields, extract a helper:

```js
function validateEnum(value, validValues, fieldName) {
  if (value !== undefined && !validValues.includes(value)) {
    return `${fieldName} must be one of: ${validValues.join(', ')}`
  }
  return null
}
```

### Consistent early returns
Use early returns for validation errors to avoid deep nesting:

```js
// WRONG — nested ifs
export function createTask(body) {
  if (body.title) {
    if (VALID_STATUSES.includes(body.status ?? 'todo')) {
      // ... create
    } else {
      return { error: '...', status: 400 }
    }
  } else {
    return { error: '...', status: 400 }
  }
}

// CORRECT — early returns
export function createTask(body) {
  if (!body.title?.trim()) return { error: 'title is required', status: 400 }
  if (body.status && !VALID_STATUSES.includes(body.status)) return { error: '...', status: 400 }
  // ... create
}
```

---

## Persistence Refactors (src/persistence/taskStore.js)

### Immutability enforcement
The `updateTask` function must always override `id` and `createdAt` from the stored task, never from the `updates` argument. Verify this spread order:

```js
// CORRECT spread order — task values (id, createdAt) override updates
const updated = { ...task, ...updates, id, createdAt: task.createdAt, updatedAt: new Date().toISOString() }
```
