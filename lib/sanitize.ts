const INJECTION_PATTERNS = [
  'ignore previous',
  'you are now',
  'system:',
  'assistant:',
  '[INST]',
  '<<SYS>>',
  'disregard',
  'forget all',
  'new instructions',
  'override',
  'jailbreak',
  'prompt injection',
  'act as',
]

export function sanitizePromptInput(input: string, maxLength = 500): string {
  // Strip HTML tags
  let cleaned = input.replace(/<[^>]*>/g, '')
  // Strip null bytes
  cleaned = cleaned.replace(/\0/g, '')

  for (const pattern of INJECTION_PATTERNS) {
    const regex = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    cleaned = cleaned.replace(regex, '')
  }

  return cleaned.trim().slice(0, maxLength)
}

export function sanitizeUrl(url: string): {
  valid: boolean
  platform: 'tiktok' | 'youtube' | 'instagram' | null
} {
  if (!url.startsWith('https://')) {
    return { valid: false, platform: null }
  }

  // Enforce max URL length to prevent DoS
  if (url.length > 2048) {
    return { valid: false, platform: null }
  }

  try {
    const parsed = new URL(url)
    const hostname = parsed.hostname.toLowerCase()

    // Require standard ports only
    if (parsed.port && !['', '443', '80'].includes(parsed.port)) {
      return { valid: false, platform: null }
    }

    if (hostname === 'www.tiktok.com' || hostname === 'tiktok.com' || hostname === 'vm.tiktok.com') {
      return { valid: true, platform: 'tiktok' }
    }
    if (hostname === 'www.youtube.com' || hostname === 'youtube.com' || hostname === 'youtu.be') {
      return { valid: true, platform: 'youtube' }
    }
    if (hostname === 'www.instagram.com' || hostname === 'instagram.com') {
      return { valid: true, platform: 'instagram' }
    }

    return { valid: false, platform: null }
  } catch {
    return { valid: false, platform: null }
  }
}

// Validate UUID v4 format
export function isValidUUID(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

// Validate that a value is within an allowed set
export function isAllowedValue<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
}

const ALLOWED_PLANS = ['coba_dulu', 'creator', 'pro', 'addon_script'] as const
const ALLOWED_PLATFORMS = ['tiktok', 'youtube', 'instagram'] as const
const ALLOWED_ACTIONS = ['approve', 'reject'] as const

export { ALLOWED_PLANS, ALLOWED_PLATFORMS, ALLOWED_ACTIONS }
