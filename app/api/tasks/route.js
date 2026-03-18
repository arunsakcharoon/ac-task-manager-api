/**
 * app/api/tasks/route.js
 * HTTP adapter for the Tasks collection.
 * Thin layer only — all logic lives in src/api/handlers/tasks.js
 */

import { listTasks, createTask } from '../../../src/api/handlers/tasks.js'
import { ok, created, badRequest, serverError } from '../../../src/api/lib/respond.js'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const result = listTasks(searchParams)
    return ok(result.data)
  } catch {
    return serverError()
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return badRequest('Request body must be a JSON object')
    }
    const result = createTask(body)
    if (result.error) return badRequest(result.error)
    return created(result.data)
  } catch {
    return serverError()
  }
}
