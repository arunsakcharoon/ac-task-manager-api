# Runbook — Deployment

## 1. Local Development

```bash
# Clone the repo
git clone https://github.com/arunsakcharoon/ac-task-manager-api.git
cd ac-task-manager-api

# Install dependencies
npm install

# Start the dev server
npm run dev
# → http://localhost:3000
```

Verify the API is running:
```bash
curl http://localhost:3000/api/tasks
# Expected: { "success": true, "data": [] }
```

---

## 2. Test All Endpoints Locally

```bash
BASE=http://localhost:3000

# List tasks (empty on fresh start)
curl $BASE/api/tasks

# Create a task
curl -X POST $BASE/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Deploy to Vercel","status":"todo","priority":"high"}'

# List tasks (copy the id from the response)
curl $BASE/api/tasks

# Get one task (replace TASK_ID)
curl $BASE/api/tasks/TASK_ID

# Update a task
curl -X PUT $BASE/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'

# Delete a task
curl -X DELETE $BASE/api/tasks/TASK_ID

# Confirm it's gone (expect 404)
curl $BASE/api/tasks/TASK_ID
```

---

## 3. Seed Sample Data

With the dev server running in another terminal:

```bash
npm run seed
# Output: Created: <uuid> — Design database schema [done]
#         Created: <uuid> — Implement CRUD API routes [done]
#         ...
#         Total tasks in store: 5
```

---

## 4. GitHub Setup

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: Claude Code project structure example"

# Push to GitHub
git remote add origin https://github.com/arunsakcharoon/ac-task-manager-api.git
git push -u origin main
```

---

## 5. Vercel Deployment

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import the `ac-task-manager-api` GitHub repository
3. Vercel auto-detects **Next.js** — no changes needed to build settings
4. No environment variables required
5. Click **Deploy**
6. Wait ~60 seconds for the build to complete
7. Your live URL will be shown (e.g., `https://ac-task-manager-api.vercel.app`)

---

## 6. Post-Deploy Verification

Replace `YOUR_URL` with your Vercel deployment URL:

```bash
# Health check (exits 0 if healthy)
node tools/scripts/health-check.js https://YOUR_URL.vercel.app

# Manual endpoint verification
BASE=https://YOUR_URL.vercel.app

curl $BASE/api/tasks                          # → 200 []
curl -X POST $BASE/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Prod smoke test"}'            # → 201 Task created
curl $BASE/api/tasks                          # → 200 [task]
```

---

## 7. Rollback

If a deployment causes issues:

1. Go to **Vercel Dashboard** → Your Project → **Deployments**
2. Find the last known-good deployment
3. Click **...** → **Promote to Production**

The previous deployment is restored within seconds.

---

## 8. Common Issues

| Symptom | Cause | Fix |
|---|---|---|
| `npm run dev` fails | Node version < 18 | Use `node --version`; upgrade to Node 18+ |
| `crypto.randomUUID is not a function` | Node version < 14.17 | Upgrade to Node 18+ |
| Vercel build fails: `Module not found` | Import path issue | Check relative paths in `app/api/` route files |
| 404 on `/api/tasks` in Vercel | Route file not in `app/api/` | Confirm route files are at `app/api/tasks/route.js` |
| Empty task list after seed | Seed hit a different server instance | In-memory store is per-instance; seed resets on cold start |
| `405 Method Not Allowed` | Wrong HTTP method | Confirm the method matches the route's exported handler name |
