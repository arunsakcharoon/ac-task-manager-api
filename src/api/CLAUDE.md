# API Layer — Claude Context

This module contains the business logic and HTTP response utilities for the Task Manager API.
It sits between the Next.js route files (`app/api/`) and the persistence layer (`src/persistence/`).

## Architecture — The Two-Layer Rule

```
app/api/tasks/route.js          ← HTTP ONLY: parse request, call handler, return Response
  └── src/api/handlers/tasks.js ← LOGIC ONLY: validate input, call store, return plain object
        └── src/persistence/taskStore.js ← DATA ONLY: Map operations
```

**Route files must never:**
- Access `taskStore` directly
- Perform input validation
- Contain business logic

**Handler functions must never:**
- Construct `Response` objects
- Import from `app/`
- Know about HTTP status codes (they return `{ error, status }` for the route to interpret)

## Handler Functions (`handlers/tasks.js`)

| Function | Args | Returns |
|---|---|---|
| `listTasks` | `(searchParams: URLSearchParams)` | `{ data: Task[] }` |
| `createTask` | `(body: object)` | `{ data: Task }` or `{ error, status }` |
| `getTaskById` | `(id: string)` | `{ data: Task }` or `{ error, status }` |
| `updateTask` | `(id: string, body: object)` | `{ data: Task }` or `{ error, status }` |
| `deleteTask` | `(id: string)` | `{ data: { deleted, id } }` or `{ error, status }` |

## Response Helpers (`lib/respond.js`)

Always use these in route files — never construct `Response` objects manually:

| Helper | Status | Use when |
|---|---|---|
| `ok(data)` | 200 | Successful GET / PUT / DELETE |
| `created(data)` | 201 | Successful POST (new resource) |
| `badRequest(msg)` | 400 | Invalid input from caller |
| `notFound(msg)` | 404 | Resource does not exist |
| `serverError()` | 500 | Unexpected server-side failure |

## Validation Rules

- `title`: required on create, non-empty string; optional on update but non-empty if provided
- `status`: must be `todo | in-progress | done` if provided
- `priority`: must be `low | medium | high` if provided
- `dueDate`: must parse as valid date if provided (null is allowed to clear it)
- PUT body must include at least one valid field

## Constants

`VALID_STATUSES` and `VALID_PRIORITIES` are defined at the top of `handlers/tasks.js`.
Never inline these as string literals elsewhere — always import from handlers or reference the source.
