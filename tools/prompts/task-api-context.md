# Task Manager API — Claude Session Bootstrap Prompt

Use this at the start of a new Claude Code session on this project to give Claude full context.

---

You are working on **AC Task Manager API** — a Next.js 14 App Router REST API for task management, built as a Claude Code project structure example.

## Architecture (Two-Layer Rule)

```
app/api/ route files       → HTTP only (parse request, call handler, return Response)
src/api/handlers/tasks.js  → Logic only (validate input, call store, return plain objects)
src/persistence/taskStore.js → Data only (in-memory Map, pure CRUD)
```

**Critical rules:**
- Route files never touch `taskStore` directly
- Handler functions never construct `Response` objects
- Always use `src/api/lib/respond.js` helpers in route files

## Task Schema

```
id          string   UUID (auto-generated, immutable)
title       string   required, non-empty
description string   optional, null by default
status      string   todo | in-progress | done   (default: todo)
priority    string   low | medium | high          (default: medium)
dueDate     string   ISO 8601 date string, optional, null by default
createdAt   string   ISO datetime (auto-set, immutable)
updatedAt   string   ISO datetime (auto-updated on modification)
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | /api/tasks | List all tasks (?status= filter supported) |
| POST | /api/tasks | Create a new task |
| GET | /api/tasks/:id | Get one task by UUID |
| PUT | /api/tasks/:id | Partial update (only send changed fields) |
| DELETE | /api/tasks/:id | Delete a task |

## Response Contract

```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": "human-readable message" }
```

## Key File Map

```
app/api/tasks/route.js           ← GET list, POST create
app/api/tasks/[id]/route.js      ← GET, PUT, DELETE by ID
src/api/handlers/tasks.js        ← all business logic + validation
src/api/lib/respond.js           ← ok(), created(), badRequest(), notFound(), serverError()
src/persistence/taskStore.js     ← in-memory Map store
```

## Constants (defined in src/api/handlers/tasks.js)

```js
const VALID_STATUSES  = ['todo', 'in-progress', 'done']
const VALID_PRIORITIES = ['low', 'medium', 'high']
```

Never inline these. Always use the constants.

## Available Claude Skills

```
/code-review  → .claude/skills/code-review/SKILL.md
/refactor     → .claude/skills/refactor/SKILL.md
/release      → .claude/skills/release/SKILL.md
```

## Dev Commands

```bash
npm run dev     # start dev server on localhost:3000
npm run seed    # seed 5 sample tasks (requires dev server)
npm run health  # verify API is alive (exits 0 if healthy)
```
