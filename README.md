# AC Task Manager API

A **Task Manager REST API** built with Next.js 14 App Router — demonstrating the Claude Code
project structure with real, working code. Zero external services. Instant Vercel deployment.

## What This Project Is

This repo is a learning example that mirrors the Claude Code project structure diagram:

- `CLAUDE.md` files give Claude the context it needs to work in each module
- `.claude/skills/` contains reusable AI workflows for code-review, refactor, and release
- `.claude/hooks/` enforces guardrails automatically before every tool use
- `docs/` captures architecture decisions and operational runbooks
- `src/` holds the actual application code, split into clean layers
- `tools/` provides scripts and prompts for development and testing

---

## The Claude Code Flow / Loop

This is the repeating cycle you use when developing with Claude Code on this project:

```
┌─────────────────────────────────────────────────────────────────────┐
│                    THE CLAUDE CODE LOOP                             │
│                                                                     │
│  1. ORIENT ──────────────────────────────────────────────────────   │
│     Claude reads CLAUDE.md (root) → domain model, rules, commands  │
│     Claude reads src/api/CLAUDE.md → understands the handler layer  │
│     Claude reads src/persistence/CLAUDE.md → understands the store  │
│                                                                     │
│  2. PLAN (using a skill) ────────────────────────────────────────   │
│     /code-review src/api/handlers/tasks.js                          │
│       → Claude runs the code-review SKILL.md checklist             │
│     /refactor src/persistence/taskStore.js                          │
│       → Claude applies refactor SKILL.md patterns                  │
│                                                                     │
│  3. ACT ─────────────────────────────────────────────────────────   │
│     Claude edits src/ files, following the two-layer rule          │
│     .claude/hooks/pre-tool-use.sh guards dangerous operations       │
│       (blocks .env writes, warns on logic-in-routes)               │
│                                                                     │
│  4. VERIFY ──────────────────────────────────────────────────────   │
│     npm run health  → hits GET /api/tasks, exits 0 if healthy      │
│     npm run seed    → creates 5 tasks, confirms full CRUD cycle     │
│                                                                     │
│  5. RELEASE ─────────────────────────────────────────────────────   │
│     /release                                                        │
│       → Claude follows release SKILL.md step-by-step              │
│       → npm version patch → git push --tags                        │
│       → Vercel auto-deploys on push to main                        │
│       → Post-deploy verification against live URL                  │
│                                                                     │
│  6. DOCUMENT ────────────────────────────────────────────────────   │
│     New architectural decision? → docs/decisions/NNN-name.md       │
│     New operational step? → docs/runbooks/deployment.md            │
│                                                                     │
│  └── back to ORIENT for the next change ──────────────────────────  │
└─────────────────────────────────────────────────────────────────────┘
```

**Why this loop works:**
- Claude always starts oriented (CLAUDE.md = project memory)
- Skills make repeatable tasks consistent and auditable
- Hooks prevent common mistakes before they happen
- Verify steps catch regressions immediately
- The release skill makes deployments a checklist, not guesswork
- Documentation grows with the codebase, not after it

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| HTTP / Routing | Next.js 14 App Router | File-based API routes, Vercel-native |
| Business Logic | Vanilla JS | Handler functions in `src/api/handlers/` |
| Data Store | In-memory `Map` | Zero-dependency CRUD, swappable interface |
| Deployment | Vercel | Auto-deploys on `git push` to main |
| AI Workflow | Claude Code | Skills, hooks, CLAUDE.md context files |

---

## API Routes

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/tasks` | List all tasks. Filter: `?status=todo\|in-progress\|done` |
| `POST` | `/api/tasks` | Create a task |
| `GET` | `/api/tasks/:id` | Get one task by UUID |
| `PUT` | `/api/tasks/:id` | Partial update (send only changed fields) |
| `DELETE` | `/api/tasks/:id` | Delete a task |

### Response Format

All responses use a consistent envelope:

```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": "description of what went wrong" }
```

### Sample: Create a Task

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{ "title": "Write tests", "priority": "high", "status": "todo" }'
```

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-...",
    "title": "Write tests",
    "description": null,
    "status": "todo",
    "priority": "high",
    "dueDate": null,
    "createdAt": "2026-03-18T10:00:00.000Z",
    "updatedAt": "2026-03-18T10:00:00.000Z"
  }
}
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
# → http://localhost:3000

# 3. Visit the API index page
open http://localhost:3000

# 4. Seed sample tasks (in a second terminal, with dev server running)
npm run seed

# 5. Verify the API is healthy
npm run health
```

---

## Project Structure

```
├── CLAUDE.md                     Root Claude context (read first)
├── README.md                     This file
├── package.json
├── next.config.js
├── vercel.json
│
├── app/                          Next.js App Router
│   ├── layout.js                 Root HTML layout
│   ├── page.js                   API index page (visible at /)
│   └── api/tasks/
│       ├── route.js              GET /api/tasks, POST /api/tasks
│       └── [id]/route.js         GET/PUT/DELETE /api/tasks/:id
│
├── src/
│   ├── api/
│   │   ├── CLAUDE.md             API layer context for Claude
│   │   ├── handlers/tasks.js     All validation + business logic
│   │   └── lib/respond.js        HTTP Response helpers
│   └── persistence/
│       ├── CLAUDE.md             Persistence layer context for Claude
│       └── taskStore.js          In-memory Map store
│
├── docs/
│   ├── architecture.md           System architecture + data flow
│   ├── decisions/                Architecture Decision Records (ADRs)
│   └── runbooks/                 Operational guides
│
├── .claude/
│   ├── settings.json             Claude Code permissions
│   ├── hooks/pre-tool-use.sh     Auto-runs before every Claude tool use
│   └── skills/
│       ├── code-review/SKILL.md  /code-review skill
│       ├── refactor/SKILL.md     /refactor skill
│       └── release/SKILL.md      /release skill
│
└── tools/
    ├── scripts/
    │   ├── seed-api.js           Seed 5 sample tasks via HTTP
    │   └── health-check.js       Verify API is alive
    └── prompts/
        └── task-api-context.md   Reusable Claude session bootstrap
```

---

## Vercel Deployment

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import the repo
3. Framework is auto-detected as **Next.js** — no changes needed
4. Click **Deploy**
5. Verify: `node tools/scripts/health-check.js https://your-project.vercel.app`

---

## Data Persistence Note

This project uses an **in-memory store**. Data resets on server cold start (including every
Vercel cold start). This is intentional for a learning example.

To add real persistence, replace `src/persistence/taskStore.js` with an implementation that
exports the same function signatures. No other files need to change. Good options:
- **Vercel KV** (Redis) — serverless-native, no cold start loss
- **Supabase** (PostgreSQL) — free tier, full SQL
- **PlanetScale** (MySQL) — serverless-friendly branching
