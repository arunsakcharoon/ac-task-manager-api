#!/usr/bin/env node
/**
 * tools/scripts/health-check.js
 * Hits GET /api/tasks and exits 0 (healthy) or 1 (unhealthy).
 *
 * Usage:
 *   npm run health                                        (localhost:3000)
 *   node tools/scripts/health-check.js https://your.vercel.app
 */

const BASE_URL = process.argv[2] || process.env.BASE_URL || 'http://localhost:3000'

async function check() {
  const url = `${BASE_URL}/api/tasks`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    if (!json.success) throw new Error('API returned success:false')
    console.log(`OK  ${url} → ${res.status} (${json.data.length} task(s) in store)`)
    process.exit(0)
  } catch (err) {
    console.error(`FAIL ${url} → ${err.message}`)
    process.exit(1)
  }
}

check()
