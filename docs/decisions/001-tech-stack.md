# ADR 001 — Technology Stack

**Status:** Accepted
**Date:** 2026-03-18
**Author:** AC Company AI Consult

---

## Context

We need a working API example that:
1. Demonstrates the Claude Code project structure clearly
2. Can be deployed to Vercel with minimal configuration
3. Requires no external services (database, auth, etc.) to run
4. Serves as a reference for future Claude Code projects

---

## Decision

Use **Next.js 14 App Router** with an **in-memory Map** as the data store.

---

## Options Considered

### Option A (Chosen): Next.js + In-memory Map

**Pros:**
- Zero external dependencies beyond Next.js itself
- First-class Vercel support — auto-detected, no config needed
- `crypto.randomUUID()` built into Node 18+ (no uuid package)
- The store exports the same function signatures a real DB layer would use — swapping it later requires zero changes outside `src/persistence/`
- Instant `npm install && npm run dev` — no environment setup

**Cons:**
- Data resets on Vercel cold start
- Not suitable for production multi-user use without replacing the store

---

### Option B: Next.js + Vercel KV (Redis)

**Pros:** Persistent across cold starts, serverless-native

**Cons:** Requires a Vercel account with KV add-on enabled; adds `@vercel/kv` dependency; requires environment variables to be configured before the app works

---

### Option C: Next.js + SQLite (better-sqlite3)

**Pros:** Familiar SQL, persistent on local disk

**Cons:** Native Node.js bindings require special Vercel build configuration (`@vercel/node` builder); SQLite file is not shared across Vercel serverless function instances; significantly more setup friction

---

## Rationale

The goal of this repository is to demonstrate the **Claude Code project structure**, not database configuration. The in-memory store removes all setup friction so a developer can run the project in under 60 seconds.

The store interface (`getAllTasks`, `getTaskById`, `createTask`, `updateTask`, `deleteTask`) is identical to what any database adapter would expose. A future maintainer can replace `src/persistence/taskStore.js` with a real database implementation without touching any other file.

---

## Consequences

- Ephemeral data on Vercel (acceptable for a demo/learning project)
- No database migrations needed
- No multi-instance data consistency (acceptable for single-node demo)
- Future database swap requires only replacing `src/persistence/taskStore.js`
