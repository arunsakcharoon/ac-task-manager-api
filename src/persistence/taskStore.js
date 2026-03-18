/**
 * src/persistence/taskStore.js
 * In-memory task store using a Map keyed by task UUID.
 * All callers must use the exported functions — never access the Map directly.
 */

const store = new Map()

const VALID_STATUSES = ['todo', 'in-progress', 'done']
const VALID_PRIORITIES = ['low', 'medium', 'high']

/**
 * Returns all tasks as an array.
 * @param {{ status?: string }} [filters]
 * @returns {Task[]}
 */
export function getAllTasks(filters = {}) {
  let tasks = Array.from(store.values())
  if (filters.status && VALID_STATUSES.includes(filters.status)) {
    tasks = tasks.filter((t) => t.status === filters.status)
  }
  return tasks
}

/**
 * Returns a single task by ID, or null if not found.
 * @param {string} id
 * @returns {Task|null}
 */
export function getTaskById(id) {
  return store.get(id) ?? null
}

/**
 * Creates a new task and returns it.
 * @param {{ title: string, description?: string, status?: string, priority?: string, dueDate?: string }} data
 * @returns {Task}
 */
export function createTask(data) {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const task = {
    id,
    title: data.title,
    description: data.description ?? null,
    status: data.status ?? 'todo',
    priority: data.priority ?? 'medium',
    dueDate: data.dueDate ?? null,
    createdAt: now,
    updatedAt: now,
  }
  store.set(id, task)
  return task
}

/**
 * Partially updates a task. Returns the updated task, or null if not found.
 * @param {string} id
 * @param {Partial<Task>} updates
 * @returns {Task|null}
 */
export function updateTask(id, updates) {
  const task = store.get(id)
  if (!task) return null
  const updated = {
    ...task,
    ...updates,
    id,                          // id is immutable
    createdAt: task.createdAt,   // createdAt is immutable
    updatedAt: new Date().toISOString(),
  }
  store.set(id, updated)
  return updated
}

/**
 * Deletes a task. Returns true if deleted, false if not found.
 * @param {string} id
 * @returns {boolean}
 */
export function deleteTask(id) {
  return store.delete(id)
}

/**
 * Resets the store to empty. Use only in seed scripts and tests.
 */
export function resetStore() {
  store.clear()
}
