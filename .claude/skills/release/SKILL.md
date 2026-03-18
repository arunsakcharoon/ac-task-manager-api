# Skill: Release — Task Manager API

Follow these steps in order every time you release a new version.
Do not skip steps. Check each box as you complete it.

---

## Step 1 — Determine the Version Bump

| Change type | Bump |
|---|---|
| Bug fix only | `patch` (1.0.0 → 1.0.1) |
| New feature, backwards-compatible | `minor` (1.0.0 → 1.1.0) |
| Breaking API change | `major` (1.0.0 → 2.0.0) |

---

## Step 2 — Local Pre-Release Verification

With `npm run dev` running in a separate terminal, run all 6 checks:

```bash
BASE=http://localhost:3000

# 1. Empty list on fresh start
curl -s $BASE/api/tasks | grep '"data":\[\]'

# 2. Create a task
ID=$(curl -s -X POST $BASE/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Release smoke test","status":"todo"}' \
  | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
echo "Created task: $ID"

# 3. Get the task
curl -s $BASE/api/tasks/$ID | grep '"success":true'

# 4. Update the task
curl -s -X PUT $BASE/api/tasks/$ID \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}' | grep '"status":"done"'

# 5. Delete the task
curl -s -X DELETE $BASE/api/tasks/$ID | grep '"deleted":true'

# 6. Confirm 404 after delete
curl -s $BASE/api/tasks/$ID | grep '"success":false'
```

All 6 must pass before proceeding.

---

## Step 3 — Bump Version and Tag

```bash
# patch bump (adjust to minor or major as needed)
npm version patch
# This updates package.json and creates a git tag automatically
```

---

## Step 4 — Push to GitHub

```bash
git push origin main --tags
```

Vercel auto-deploys on push to `main`. Wait ~60 seconds.

---

## Step 5 — Post-Deploy Verification

Replace `YOUR_URL` with your Vercel deployment URL:

```bash
# Health check
node tools/scripts/health-check.js https://YOUR_URL.vercel.app

# Full endpoint verification (same 6 checks as Step 2, against live URL)
BASE=https://YOUR_URL.vercel.app

curl -s $BASE/api/tasks | grep '"data":\[\]'
# ... repeat all 6 checks
```

---

## Step 6 — Rollback (if needed)

1. Go to **Vercel Dashboard** → Your Project → **Deployments**
2. Find the last known-good deployment
3. Click **...** → **Promote to Production**

---

## Release Checklist

- [ ] All 6 local endpoint checks pass (Step 2)
- [ ] Version bumped in `package.json` (Step 3)
- [ ] Git tag created and pushed (Step 3, 4)
- [ ] Vercel deployment completed without build errors (Step 4)
- [ ] Health check passes on live URL (Step 5)
- [ ] All 6 live endpoint checks pass (Step 5)
