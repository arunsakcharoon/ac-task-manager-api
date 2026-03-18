export const metadata = {
  title: 'Task Manager API',
  description: 'Claude Code project structure example — Next.js Task Manager REST API',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'monospace', padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        {children}
      </body>
    </html>
  )
}
