/**
 * src/api/lib/respond.js
 * Shared Next.js Response factory helpers.
 * Always use these in route files — never construct raw Response objects manually.
 */

const JSON_HEADER = { 'Content-Type': 'application/json' }

function json(body, status) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADER })
}

/** 200 OK — successful read or delete */
export function ok(data) {
  return json({ success: true, data }, 200)
}

/** 201 Created — successful resource creation */
export function created(data) {
  return json({ success: true, data }, 201)
}

/** 400 Bad Request — invalid input from caller */
export function badRequest(message) {
  return json({ success: false, error: message }, 400)
}

/** 404 Not Found — resource does not exist */
export function notFound(message = 'Not found') {
  return json({ success: false, error: message }, 404)
}

/** 500 Internal Server Error — unexpected server-side failure */
export function serverError() {
  return json({ success: false, error: 'Internal server error' }, 500)
}
