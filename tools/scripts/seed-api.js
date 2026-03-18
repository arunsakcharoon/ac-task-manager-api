#!/usr/bin/env node
/**
 * tools/scripts/seed-api.js
 * Seeds the running API with 5 sample tasks via HTTP.
 *
 * Usage:
 *   npm run seed                              (uses http://localhost:3000)
 *   BASE_URL=https://your.vercel.app npm run seed
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000'

const tasks = [
  {
    title: 'Design database schema',
    description: 'ERD for tasks, users, and projects. Decide on field types and constraints.',
    status: 'done',
    priority: 'high',
  },
  {
    title: 'Implement CRUD API routes',
    description: 'Next.js App Router handlers for full task lifecycle.',
    status: 'done',
    priority: 'high',
  },
  {
    title: 'Write handler unit tests',
    description: 'Test validation logic and edge cases in src/api/handlers/tasks.js.',
    status: 'in-progress',
    priority: 'medium',
  },
  {
    title: 'Set up CI/CD pipeline',
    description: 'GitHub Actions workflow that runs health-check.js on every push.',
    status: 'todo',
    priority: 'medium',
  },
  {
    title: 'Add input validation middleware',
    description: 'Extract common validation into a reusable middleware layer.',
    status: 'todo',
    priority: 'low',
  },
]

async function seed() {
  console.log(`Seeding ${BASE_URL}/api/tasks ...\n`)

  for (const task of tasks) {
    const res = await fetch(`${BASE_URL}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    })

    if (!res.ok) {
      const text = await res.text()
      console.error(`FAILED to create "${task.title}": HTTP ${res.status} — ${text}`)
      continue
    }

    const json = await res.json()
    console.log(`Created: ${json.data.id}`)
    console.log(`  title:    ${json.data.title}`)
    console.log(`  status:   ${json.data.status}`)
    console.log(`  priority: ${json.data.priority}`)
    console.log()
  }

  const listRes = await fetch(`${BASE_URL}/api/tasks`)
  const list = await listRes.json()
  console.log(`Total tasks in store: ${list.data.length}`)
}

seed().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
