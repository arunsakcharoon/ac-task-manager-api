export default function Home() {
  const routes = [
    { method: 'GET',    path: '/api/tasks',      desc: 'List all tasks (optional ?status=todo|in-progress|done)' },
    { method: 'POST',   path: '/api/tasks',      desc: 'Create a new task' },
    { method: 'GET',    path: '/api/tasks/:id',  desc: 'Get a single task by ID' },
    { method: 'PUT',    path: '/api/tasks/:id',  desc: 'Partially update a task' },
    { method: 'DELETE', path: '/api/tasks/:id',  desc: 'Delete a task' },
  ]

  return (
    <main>
      <h1 style={{ borderBottom: '2px solid #0070f3', paddingBottom: '0.5rem' }}>
        AC Task Manager API
      </h1>
      <p style={{ color: '#666' }}>
        Claude Code project structure example &mdash; Next.js 14 App Router
      </p>

      <h2>Endpoints</h2>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #ddd', textAlign: 'left' }}>
            <th style={{ padding: '8px 12px' }}>Method</th>
            <th style={{ padding: '8px 12px' }}>Path</th>
            <th style={{ padding: '8px 12px' }}>Description</th>
          </tr>
        </thead>
        <tbody>
          {routes.map((r) => (
            <tr key={r.method + r.path} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '8px 12px', color: '#0070f3', fontWeight: 'bold' }}>{r.method}</td>
              <td style={{ padding: '8px 12px' }}>{r.path}</td>
              <td style={{ padding: '8px 12px', color: '#555' }}>{r.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Response Format</h2>
      <pre style={{ background: '#f4f4f4', padding: '1rem', borderRadius: '4px' }}>{`// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": "description" }`}</pre>

      <h2>Task Schema</h2>
      <pre style={{ background: '#f4f4f4', padding: '1rem', borderRadius: '4px' }}>{`{
  "id":          "uuid",
  "title":       "string (required)",
  "description": "string | null",
  "status":      "todo | in-progress | done",
  "priority":    "low | medium | high",
  "dueDate":     "ISO date string | null",
  "createdAt":   "ISO datetime",
  "updatedAt":   "ISO datetime"
}`}</pre>

      <p style={{ color: '#999', fontSize: '0.85rem', marginTop: '2rem' }}>
        Note: uses an in-memory store — data resets on server cold start.
      </p>
    </main>
  )
}
