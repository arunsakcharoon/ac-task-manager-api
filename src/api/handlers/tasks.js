/**
 * src/api/handlers/tasks.js
 * Business logic and validation for the Tasks resource.
 * Returns plain objects — never constructs HTTP Response objects.
 * Route files in app/api/ are responsible for HTTP concerns.
 */

import {
  getAllTasks,
  getTaskById as storeGetById,
  createTask as storeCreate,
  updateTask as storeUpdate,
  deleteTask as storeDelete,
} from '../../persistence/taskStore.js'

const VALID_STATUSES = ['todo', 'in-progress', 'done']
const VALID_PRIORITIES = ['low', 'medium', 'high']

/**
 * List all tasks, with optional status filter.
 * @param {URLSearchParams} searchParams
 * @returns {{ data: Task[] }}
 */
export function listTasks(searchParams) {
  const status = searchParams.get('status')
  const filters = status ? { status } : {}
  return { data: getAllTasks(filters) }
}

/**
 * Create a new task.
 * @param {object} body
 * @returns {{ data: Task } | { error: string, status: number }}
 */
export function createTask(body) {
  if (!body.title || typeof body.title !== 'string' || body.title.trim() === '') {
    return { error: 'title is required and must be a non-empty string', status: 400 }
  }
  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
    return { error: `status must be one of: ${VALID_STATUSES.join(', ')}`, status: 400 }
  }
  if (body.priority !== undefined && !VALID_PRIORITIES.includes(body.priority)) {
    return { error: `priority must be one of: ${VALID_PRIORITIES.join(', ')}`, status: 400 }
  }
  if (body.dueDate !== undefined && isNaN(Date.parse(body.dueDate))) {
    return { error: 'dueDate must be a valid ISO date string', status: 400 }
  }
  const task = storeCreate({
    title: body.title.trim(),
    description: body.description ?? null,
    status: body.status,
    priority: body.priority,
    dueDate: body.dueDate,
  })
  return { data: task }
}

/**
 * Get a single task by ID.
 * @param {string} id
 * @returns {{ data: Task } | { error: string, status: number }}
 */
export function getTaskById(id) {
  const task = storeGetById(id)
  if (!task) return { error: `Task ${id} not found`, status: 404 }
  return { data: task }
}

/**
 * Partially update a task.
 * @param {string} id
 * @param {object} body
 * @returns {{ data: Task } | { error: string, status: number }}
 */
export function updateTask(id, body) {
  const allowed = ['title', 'description', 'status', 'priority', 'dueDate']
  const updates = Object.fromEntries(
    Object.entries(body).filter(([k]) => allowed.includes(k))
  )
  if (Object.keys(updates).length === 0) {
    return { error: 'Request body must include at least one updatable field', status: 400 }
  }
  if (updates.title !== undefined) {
    if (typeof updates.title !== 'string' || updates.title.trim() === '') {
      return { error: 'title must be a non-empty string', status: 400 }
    }
    updates.title = updates.title.trim()
  }
  if (updates.status !== undefined && !VALID_STATUSES.includes(updates.status)) {
    return { error: `status must be one of: ${VALID_STATUSES.join(', ')}`, status: 400 }
  }
  if (updates.priority !== undefined && !VALID_PRIORITIES.includes(updates.priority)) {
    return { error: `priority must be one of: ${VALID_PRIORITIES.join(', ')}`, status: 400 }
  }
  if (updates.dueDate !== undefined && updates.dueDate !== null && isNaN(Date.parse(updates.dueDate))) {
    return { error: 'dueDate must be a valid ISO date string', status: 400 }
  }
  const task = storeUpdate(id, updates)
  if (!task) return { error: `Task ${id} not found`, status: 404 }
  return { data: task }
}

/**
 * Delete a task by ID.
 * @param {string} id
 * @returns {{ data: { deleted: boolean, id: string } } | { error: string, status: number }}
 */
export function deleteTask(id) {
  const deleted = storeDelete(id)
  if (!deleted) return { error: `Task ${id} not found`, status: 404 }
  return { data: { deleted: true, id } }
}
