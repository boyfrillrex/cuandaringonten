'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface PartnerFormProps {
  hasActivePlan: boolean
}

const PLATFORM_PATTERNS: { pattern: RegExp; platform: string }[] = [
  { pattern: /tiktok\.com/i, platform: 'TikTok' },
  { pattern: /youtu(be\.com|\.be)/i, platform: 'YouTube' },
  { pattern: /instagram\.com/i, platform: 'Instagram' },
]

function detectPlatform(url: string): string | null {
  for (const { pattern, platform } of PLATFORM_PATTERNS) {
    if (pattern.test(url)) return platform
  }
  return null
}

export default function PartnerForm({ hasActivePlan }: PartnerFormProps) {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const detectedPlatform = url.trim() ? detectPlatform(url.trim()) : null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!url.trim()) {
      setError('URL video wajib diisi.')
      return
    }

    if (!url.trim().startsWith('https://')) {
      setError('URL harus menggunakan HTTPS.')
      return
    }

    if (!detectedPlatform) {
      setError('URL harus dari TikTok, YouTube, atau Instagram.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/partner/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_url: url.trim() }),
      })

      const json = await res.json()

      if (!res.ok) {
        setError(json.error ?? 'Gagal submit.')
        return
      }

      const status = json.data?.status
      if (status === 'pending_review') {
        setSuccess('Video berhasil disubmit! Menunggu review admin.')
      } else if (status === 'below_threshold') {
        setSuccess('Video disubmit, namun verifikasi otomatis gagal. Admin akan mereview manual.')
      } else {
        setSuccess('Video berhasil disubmit!')
      }

      setUrl('')
      router.refresh()
    } catch {
      setError('Terjadi kesalahan. Coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!hasActivePlan) {
    return (
      <div className="bg-panel/60 rounded-xl border border-white/[0.06] p-6 text-center space-y-3">
        <p className="text-[14px] text-mute">
          Kamu perlu paket aktif untuk submit video ke Partner Program.
        </p>
        <a
          href="/pricing"
          className="inline-block text-[13px] font-medium px-5 py-2 rounded-lg bg-blue/10 text-blue-soft ring-1 ring-blue/30 hover:bg-blue/20 transition-all"
        >
          Lihat Paket →
        </a>
      </div>
    )
  }

  return (
    <div className="bg-panel/60 rounded-xl border border-white/[0.06] p-5 sm:p-6 space-y-4">
      <div>
        <h2 className="text-[15px] font-semibold">Submit Video</h2>
        <p className="text-[12.5px] text-mute mt-1">
          Paste URL video TikTok, YouTube, atau Instagram yang dibuat dengan panduan CCGD.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <div className="relative">
            <input
              type="url"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError(null); setSuccess(null) }}
              placeholder="https://www.tiktok.com/@username/video/..."
              className="w-full bg-ink/60 border border-white/10 rounded-lg px-4 py-3 text-[13.5px] text-white placeholder:text-faint focus:outline-none focus:ring-2 focus:ring-blue/40 focus:border-blue/40 transition-all pr-24"
              disabled={submitting}
            />
            {detectedPlatform && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-blue/10 text-blue-soft ring-1 ring-blue/30">
                {detectedPlatform}
              </span>
            )}
          </div>
        </div>

        {error && (
          <p className="text-[12.5px] text-red-400 bg-red-500/5 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {success && (
          <p className="text-[12.5px] text-green-400 bg-green-500/5 rounded-lg px-3 py-2">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !url.trim()}
          className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-blue text-white text-[13.5px] font-medium hover:bg-blue-hov disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Mengirim...
            </>
          ) : (
            'Submit Video'
          )}
        </button>
      </form>

      {/* How it works */}
      <div className="border-t border-white/[0.06] pt-4 mt-4">
        <p className="text-[11.5px] text-faint font-medium uppercase tracking-wide mb-2">Cara Kerja</p>
        <ol className="space-y-1.5 text-[12.5px] text-mute">
          <li className="flex gap-2">
            <span className="text-blue-soft font-mono shrink-0">1.</span>
            <span>Buat konten menggunakan CCGD dari cuandaringonten</span>
          </li>
          <li className="flex gap-2">
            <span className="text-blue-soft font-mono shrink-0">2.</span>
            <span>Upload video ke TikTok, YouTube, atau Instagram</span>
          </li>
          <li className="flex gap-2">
            <span className="text-blue-soft font-mono shrink-0">3.</span>
            <span>Submit URL video di form di atas</span>
          </li>
          <li className="flex gap-2">
            <span className="text-blue-soft font-mono shrink-0">4.</span>
            <span>Admin akan mereview dan approve jika memenuhi syarat</span>
          </li>
          <li className="flex gap-2">
            <span className="text-blue-soft font-mono shrink-0">5.</span>
            <span>Cashback <span className="text-orange font-medium">Rp 25.000</span> ditambahkan ke saldo credit kamu</span>
          </li>
        </ol>
      </div>
    </div>
  )
}
