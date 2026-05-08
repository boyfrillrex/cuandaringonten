'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { CCGDInputProfile } from '@/types/database'

const CATEGORIES = [
  'Finansial & Investasi',
  'Kesehatan & Wellness',
  'Teknologi & Gadget',
  'Fashion & Beauty',
  'Kuliner & Masakan',
  'Pendidikan & Edukasi',
  'Bisnis & Entrepreneurship',
  'Gaming & Esports',
  'Olahraga & Fitness',
  'Hiburan & Humor',
  'Parenting & Keluarga',
  'Perjalanan & Wisata',
  'Seni & Kreativitas',
  'Pertanian & Alam',
  'Lainnya',
]

const PLATFORMS = [
  { value: 'TikTok', label: 'TikTok' },
  { value: 'Instagram Reels', label: 'Instagram Reels' },
  { value: 'YouTube Shorts', label: 'YouTube Shorts' },
  { value: 'YouTube Long', label: 'YouTube Long' },
]

const TIME_OPTIONS = [
  '1 jam / hari',
  '2 jam / hari',
  '3 jam / hari',
  '4+ jam / hari',
]

const MONETIZATION_OPTIONS = [
  'Brand Deal / Endorsement',
  'AdSense / Revenue Share',
  'Affiliate Marketing',
  'Jualan Produk Sendiri',
  'Membership / Konten Eksklusif',
  'Semua Opsi',
]

const STYLE_OPTIONS = [
  'Edukatif & Informatif',
  'Hiburan & Komedi',
  'Inspiratif & Motivasi',
  'Tutorial / How-To',
  'Review & Rekomendasi',
  'Storytelling / Vlog',
]

const EXPERIENCE_OPTIONS = [
  'Pemula (belum pernah posting)',
  'Baru mulai (1–3 bulan)',
  'Menengah (3–12 bulan)',
  'Berpengalaman (1+ tahun)',
]

interface Props {
  canGenerate: boolean
  quotaRemaining: number
}

function Select({
  id,
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  id: string
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
  disabled?: boolean
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] text-slate-300 font-medium mb-1.5">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full rounded-lg bg-slate-950/60 ring-1 ring-white/[0.09] focus:ring-blue/50 border-0 px-3 py-2.5 text-[13.5px] text-slate-200 focus:outline-none transition-shadow disabled:opacity-50 disabled:cursor-not-allowed appearance-none"
      >
        <option value="" className="bg-[#0F172A] text-mute">Pilih…</option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-[#0F172A]">{opt}</option>
        ))}
      </select>
    </div>
  )
}

export default function GenerateForm({ canGenerate, quotaRemaining }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [category, setCategory] = useState('')
  const [subInterest, setSubInterest] = useState('')
  const [platforms, setPlatforms] = useState<string[]>([])
  const [timeAvailable, setTimeAvailable] = useState('')
  const [monetization, setMonetization] = useState('')
  const [style, setStyle] = useState('')
  const [experience, setExperience] = useState('')

  function togglePlatform(p: string) {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    )
  }

  const isValid =
    category && subInterest.trim().length >= 3 && platforms.length > 0 &&
    timeAvailable && monetization && style && experience

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || !canGenerate) return
    setError(null)
    setLoading(true)

    try {
      const formData: CCGDInputProfile = {
        interest_category: category,
        sub_interest: subInterest.trim(),
        target_platform: platforms,
        time_available: timeAvailable,
        monetization_goal: monetization,
        content_style_preference: style,
        experience_level: experience,
      }

      const res = await fetch('/api/ccgd/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form_data: formData }),
      })

      const json = await res.json()

      if (!res.ok) {
        setError(json.error ?? 'Terjadi kesalahan. Coba lagi.')
        return
      }

      router.push(`/ccgd/${json.data.ccgd_id}`)
    } catch {
      setError('Koneksi bermasalah. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-500/10 ring-1 ring-red-500/30 px-4 py-3 text-[13.5px] text-red-300">
          {error}
        </div>
      )}

      {/* Category */}
      <Select
        id="category"
        label="Kategori Konten"
        value={category}
        options={CATEGORIES}
        onChange={setCategory}
        disabled={!canGenerate}
      />

      {/* Sub-interest */}
      <div>
        <label htmlFor="sub" className="block text-[13px] text-slate-300 font-medium mb-1.5">
          Topik / Sub-niche Spesifik
        </label>
        <input
          id="sub"
          type="text"
          placeholder="misal: investasi reksadana untuk gaji UMR, skincare under 100rb"
          value={subInterest}
          onChange={(e) => setSubInterest(e.target.value)}
          disabled={!canGenerate}
          maxLength={200}
          className="w-full rounded-lg bg-slate-950/60 ring-1 ring-white/[0.09] focus:ring-blue/50 border-0 px-3 py-2.5 text-[13.5px] text-slate-200 placeholder:text-slate-500 focus:outline-none transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <p className="mt-1 text-[11.5px] text-faint">Makin spesifik, makin bagus hasilnya. Minimal 3 karakter.</p>
      </div>

      {/* Platform multi-select */}
      <div>
        <label className="block text-[13px] text-slate-300 font-medium mb-2">Target Platform</label>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map(({ value, label }) => {
            const selected = platforms.includes(value)
            return (
              <button
                key={value}
                type="button"
                onClick={() => togglePlatform(value)}
                disabled={!canGenerate}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-medium ring-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  selected
                    ? 'bg-blue/10 text-blue-soft ring-blue/40'
                    : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                }`}
              >
                {selected && <span className="mr-1.5 text-[11px]">✓</span>}
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Two-column selects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select id="time" label="Waktu tersedia / hari" value={timeAvailable} options={TIME_OPTIONS} onChange={setTimeAvailable} disabled={!canGenerate} />
        <Select id="monetization" label="Tujuan Monetisasi" value={monetization} options={MONETIZATION_OPTIONS} onChange={setMonetization} disabled={!canGenerate} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select id="style" label="Gaya Konten" value={style} options={STYLE_OPTIONS} onChange={setStyle} disabled={!canGenerate} />
        <Select id="experience" label="Level Pengalaman" value={experience} options={EXPERIENCE_OPTIONS} onChange={setExperience} disabled={!canGenerate} />
      </div>

      {/* Submit */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={!isValid || !canGenerate || loading}
          className="w-full flex items-center justify-center gap-2.5 rounded-lg py-3.5 text-[15px] font-semibold transition-all ring-1 disabled:cursor-not-allowed
            enabled:bg-orange enabled:text-white enabled:ring-orange/60 enabled:hover:bg-orange-hov enabled:btn-primary
            disabled:bg-white/[0.04] disabled:text-mute disabled:ring-white/[0.08]"
        >
          {loading ? (
            <>
              <svg className="spin w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Generating CCGD… (~45 detik)
            </>
          ) : (
            <>
              Generate CCGD
              {canGenerate && quotaRemaining !== -1 && (
                <span className="font-mono text-[12px] opacity-70">({quotaRemaining} tersisa)</span>
              )}
              {canGenerate && quotaRemaining === -1 && (
                <span className="font-mono text-[12px] opacity-70">(∞)</span>
              )}
            </>
          )}
        </button>
        {loading && (
          <p className="mt-2.5 text-center text-[12.5px] text-faint">
            AI sedang menyiapkan dokumen kamu — jangan tutup tab ini.
          </p>
        )}
      </div>
    </form>
  )
}
