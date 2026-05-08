type RateLimitEntry = { count: number; resetAt: number }
const store = new Map<string, RateLimitEntry>()

// Evict expired entries every 5 minutes to prevent memory growth
let lastCleanup = Date.now()
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000

function maybeCleanup() {
  const now = Date.now()
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return
  lastCleanup = now
  store.forEach((entry, key) => {
    if (now > entry.resetAt) store.delete(key)
  })
}

export function checkRateLimit(id: string, limit: number, windowMs: number): boolean {
  maybeCleanup()

  const now = Date.now()
  const entry = store.get(id)

  if (!entry || now > entry.resetAt) {
    store.set(id, { count: 1, resetAt: now + windowMs })
    return true
  }

  if (entry.count >= limit) return false

  entry.count++
  return true
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'
  )
}
