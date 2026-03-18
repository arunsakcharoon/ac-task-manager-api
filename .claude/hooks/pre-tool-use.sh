#!/bin/sh
# .claude/hooks/pre-tool-use.sh
# Pre-tool-use hook — runs before every Claude Code tool invocation.
# Exit 1 to BLOCK the tool call. Exit 0 to ALLOW it.
#
# Args:
#   $1 = tool name (e.g., "Write", "Bash", "Edit")
#   $2 = tool input as JSON string

TOOL_NAME="$1"
TOOL_INPUT="$2"

# ── Block 1: Prevent writing to .env files ────────────────────────────────────
# .env files may contain secrets. Document environment variables in .env.example.
case "$TOOL_INPUT" in
  *\.env*)
    echo "BLOCKED: Writing to .env files is not allowed."
    echo "Use .env.example to document environment variables."
    exit 1
    ;;
esac

# ── Block 2: Prevent running 'next build' in dev sessions ────────────────────
# next build is expensive and should only run in CI (Vercel auto-builds on push).
case "$TOOL_INPUT" in
  *"next build"*)
    echo "BLOCKED: Do not run 'next build' in dev sessions."
    echo "Vercel runs the build automatically on push to main."
    echo "Use 'npm run dev' locally instead."
    exit 1
    ;;
esac

# ── Block 3: Prevent rm -rf ───────────────────────────────────────────────────
case "$TOOL_INPUT" in
  *"rm -rf"*)
    echo "BLOCKED: 'rm -rf' is not allowed. Delete files explicitly by name."
    exit 1
    ;;
esac

# ── Warning: Editing route files directly ─────────────────────────────────────
# Route files should be thin HTTP adapters. Business logic belongs in src/api/handlers/.
case "$TOOL_INPUT" in
  *"app/api"*)
    echo "WARNING: You are editing a Next.js route file."
    echo "Route files should only: parse the request, call a handler, return a Response."
    echo "Business logic belongs in src/api/handlers/tasks.js — not here."
    ;;
esac

exit 0
