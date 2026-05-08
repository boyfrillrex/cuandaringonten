export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateString))
}

export function formatDateShort(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

export function truncateUrl(url: string, maxLength = 50): string {
  if (url.length <= maxLength) return url
  return url.substring(0, maxLength) + '...'
}

export function generateOrderId(plan: string, userId: string): string {
  return `CUANDAR-${plan.toUpperCase()}-${userId.slice(0, 8)}-${Date.now()}`
}

export function getPlanDisplayName(plan: string | null): string {
  const names: Record<string, string> = {
    coba_dulu: 'Coba Dulu',
    creator: 'Creator',
    pro: 'Pro',
    addon_script: 'Script Pack',
  }
  return names[plan ?? ''] ?? 'Tidak Ada Paket'
}

export function detectPlatform(url: string): 'tiktok' | 'youtube' | 'instagram' | null {
  try {
    const hostname = new URL(url).hostname.toLowerCase()
    if (hostname.includes('tiktok.com')) return 'tiktok'
    if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) return 'youtube'
    if (hostname.includes('instagram.com')) return 'instagram'
    return null
  } catch {
    return null
  }
}
