/**
 * app/api/tasks/[id]/route.js
 * HTTP adapter for individual Task resources.
 * Thin layer only — all logic lives in src/api/handlers/tasks.js
 */

import { getTaskById, updateTask, deleteTask } from '../../../../src/api/handlers/tasks.js'
import { ok, badRequest, notFound, serverError } from '../../../../src/api/lib/respond.js'

export async function GET(_request, { params }) {
  try {
    const result = getTaskById(params.id)
    if (result.error) return notFound(result.error)
    return ok(result.data)
  } catch {
    return serverError()
  }
}

export async function PUT(request, { params }) {
  try {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return badRequest('Request body must be a JSON object')
    }
    const result = updateTask(params.id, body)
    if (result.status === 404) return notFound(result.error)
    if (result.status === 400) return badRequest(result.error)
    return ok(result.data)
  } catch {
    return serverError()
  }
}

export async function DELETE(_request, { params }) {
  try {
    const result = deleteTask(params.id)
    if (result.error) return notFound(result.error)
    return ok(result.data)
  } catch {
    return serverError()
  }
}
