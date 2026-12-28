type Level = 'info' | 'warn' | 'error'

/** One JSON object per line on stdout. Never pass a visitor's details. */
export function log(level: Level, event: string, details: Record<string, string | number> = {}) {
  process.stdout.write(
    `${JSON.stringify({ time: new Date().toISOString(), level, event, ...details })}\n`
  )
}
