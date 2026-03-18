# Architecture — Task Manager API

## Overview

The Task Manager API is a two-layer Next.js 14 App Router application deployed on Vercel.
Next.js route files serve as the HTTP layer; business logic and data access are isolated in `src/`.

## System Diagram

```
HTTP Client (curl / browser / seed script)
  │
  └── Vercel (Next.js serverless functions)
        │
        ├── GET  /api/tasks  ────────┐
        └── POST /api/tasks  ────────┤
                                     │  app/api/tasks/route.js
                                     │  (parse request → call handler → return Response)
                                     │
        ├── GET    /api/tasks/:id ───┐│
        ├── PUT    /api/tasks/:id ───┤│
        └── DELETE /api/tasks/:id ───┘│
                                      │  app/api/tasks/[id]/route.js
                                      │
                                      │  imports
                                      ▼
                          src/api/handlers/tasks.js
                          (validate input + business logic)
                          (returns plain objects, no HTTP knowledge)
                                      │
                                      │  imports
                                      ▼
                          src/persistence/taskStore.js
                          (in-memory Map, pure CRUD functions)
                          (returns Task | null | boolean)
```

## Layers

### Layer 1 — HTTP (app/api/)

**Files:** `app/api/tasks/route.js`, `app/api/tasks/[id]/route.js`

**Responsibilities:**
- Export named handler functions (`GET`, `POST`, `PUT`, `DELETE`)
- Parse the incoming `Request` object (URL params, body)
- Call the appropriate handler function from `src/api/handlers/tasks.js`
- Translate the handler result into a `Response` using `src/api/lib/respond.js`

**Must NOT:**
- Contain any validation logic
- Access `taskStore` directly
- Construct raw `Response` objects without using `respond.js`

---

### Layer 2 — Business Logic (src/api/)

**Files:** `src/api/handlers/tasks.js`, `src/api/lib/respond.js`

**Responsibilities:**
- Validate all incoming data (required fields, enum values, date formats)
- Call store functions and handle not-found cases
- Return plain objects: `{ data: Task }` on success, `{ error, status }` on failure

**Must NOT:**
- Import from `app/`
- Construct `Response` objects
- Know anything about HTTP headers or URL parsing

---

### Layer 3 — Data (src/persistence/)

**Files:** `src/persistence/taskStore.js`

**Responsibilities:**
- Maintain the in-memory `Map<string, Task>`
- Export pure CRUD functions with stable signatures
- Return `null` (not throw) when a task is not found

**Must NOT:**
- Contain validation logic
- Know about HTTP or business rules
- Be called directly from route files

---

## Data Flow Example: Create a Task

```
POST /api/tasks
Body: { "title": "Write tests", "priority": "high" }

1. app/api/tasks/route.js
   └── POST(request)
         ├── body = await request.json()
         └── calls createTask(body)              ← handler

2. src/api/handlers/tasks.js
   └── createTask({ title: "Write tests", priority: "high" })
         ├── validate: title is non-empty ✓
         ├── validate: priority is "high" ✓
         └── calls storeCreate({ title, priority })  ← store

3. src/persistence/taskStore.js
   └── createTask(data)
         ├── id = crypto.randomUUID()
         ├── task = { id, title, priority, status: "todo", ... }
         ├── store.set(id, task)
         └── return task

4. Back in route.js
   └── result = { data: task }
       return created(result.data)   ← 201 JSON response
```

---

## Deployment Architecture

```
Developer
  │  git push origin main
  │
  └── GitHub repo
        │  webhook
        └── Vercel CI
              ├── npm install
              ├── next build
              └── Deploy
                    ├── Static assets → Vercel CDN
                    └── app/api/**   → Vercel Serverless Functions
                                         (one function per route file)
```

Vercel auto-detects Next.js from `package.json`. No custom `vercel.json` build config needed.

---

## Known Limitations

| Limitation | Impact | Production path |
|---|---|---|
| In-memory store | Data lost on cold start | Replace `taskStore.js` with Vercel KV, Supabase, or PlanetScale |
| No authentication | Any caller can read/write all tasks | Add NextAuth.js or Clerk middleware |
| No pagination | All tasks returned in one response | Add `?page=` and `?limit=` query params |
| No rate limiting | Open to abuse | Add Vercel Edge Middleware with rate limiting |
| Single-instance state | No multi-region consistency | Solved by moving to a real database |
