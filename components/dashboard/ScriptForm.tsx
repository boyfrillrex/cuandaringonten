'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { CCGD } from '@/types/database'

const PLATFORMS = ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'YouTube Long']

const DURATIONS: Record<string, string[]> = {
  TikTok: ['15-30 detik', '30-60 detik', '60-90 detik'],
  'Instagram Reels': ['15-30 detik', '30-60 detik', '60-90 detik'],
  'YouTube Shorts': ['30-60 detik', '60-90 detik'],
  'YouTube Long': ['3-5 menit', '8-15 menit', '15+ menit'],
}

const STYLES = [
  'Edukatif & Informatif',
  'Hiburan / Komedi',
  'Inspiratif & Motivasi',
  'Tutorial / How-To',
  'Review & Rekomendasi',
  'Storytime / Vlog',
]

function SpinIcon() {
  return (
    <svg className="spin w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function DownloadCopyBar({ content, filename }: { content: string; filename: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(content).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDownload() {
    const blob = new Blob([content], { type: 'text/markdown; charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleCopy}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-slate-300 bg-white/[0.05] ring-1 ring-white/[0.09] hover:ring-white/[0.18] transition-all"
      >
        {copied ? (
          <><span className="text-emerald-400">✓</span> <span className="text-emerald-400">Disalin</span></>
        ) : (
          <><svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="9" height="11" rx="1.5"/><path d="M3 4H2.5A1.5 1.5 0 001 5.5v8A1.5 1.5 0 002.5 15h7A1.5 1.5 0 0011 13.5V13"/></svg> Salin</>
        )}
      </button>
      <button
        onClick={handleDownload}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-slate-300 bg-white/[0.05] ring-1 ring-white/[0.09] hover:ring-white/[0.18] transition-all"
      >
        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v9M4.5 7l3.5 3.5L11.5 7M1 12v1.5A1.5 1.5 0 002.5 15h11a1.5 1.5 0 001.5-1.5V12"/></svg>
        .md
      </button>
    </div>
  )
}

interface Props {
  canGenerate: boolean
  quotaRemaining: number
  ccgds: CCGD[]
  linkedCcgdId: string | null
  linkedCcgdNiche: string | null
}

interface ScriptResult {
  script_id: string
  content_markdown: string
}

export default function ScriptForm({ canGenerate, quotaRemaining, ccgds, linkedCcgdId, linkedCcgdNiche }: Props) {
  const [niche, setNiche] = useState(linkedCcgdNiche ?? '')
  const [topic, setTopic] = useState('')
  const [platform, setPlatform] = useState('')
  const [duration, setDuration] = useState('')
  const [style, setStyle] = useState('')
  const [attachCcgdId, setAttachCcgdId] = useState(linkedCcgdId ?? '')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ScriptResult | null>(null)

  const [storyboardLoading, setStoryboardLoading] = useState(false)
  const [storyboard, setStoryboard] = useState<string | null>(null)
  const [storyboardOpen, setStoryboardOpen] = useState(false)

  const [attaching, setAttaching] = useState(false)
  const [attached, setAttached] = useState(!!linkedCcgdId)

  const durations = platform ? DURATIONS[platform] ?? [] : []
  const isValid = niche.trim().length >= 2 && topic.trim().length >= 3 && platform && duration && style

  function handlePlatformChange(p: string) {
    setPlatform(p)
    setDuration('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || !canGenerate) return
    setError(null)
    setLoading(true)
    setResult(null)
    setStoryboard(null)
    setStoryboardOpen(false)

    try {
      const res = await fetch('/api/script/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          niche: niche.trim(),
          video_topic: topic.trim(),
          target_platform: platform,
          content_style: style,
          duration_target: duration,
        }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? 'Terjadi kesalahan.'); return }
      setResult(json.data)

      // Auto-attach to CCGD if one was selected
      if (attachCcgdId && json.data?.script_id) {
        await fetch('/api/script/attach', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ script_id: json.data.script_id, ccgd_id: attachCcgdId }),
        })
        setAttached(true)
      }
    } catch {
      setError('Koneksi bermasalah. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  async function handleGenerateStoryboard() {
    if (!result) return
    setStoryboardLoading(true)
    setStoryboard(null)
    setStoryboardOpen(true)

    try {
      const res = await fetch('/api/script/storyboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          script_id: result.script_id,
          video_topic: topic,
          content_markdown: result.content_markdown,
        }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? 'Gagal generate storyboard.'); return }
      setStoryboard(json.data.storyboard_markdown)
    } catch {
      setError('Koneksi bermasalah.')
    } finally {
      setStoryboardLoading(false)
    }
  }

  async function handleAttach(ccgdId: string) {
    if (!result?.script_id || attaching) return
    setAttaching(true)
    try {
      const res = await fetch('/api/script/attach', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script_id: result.script_id, ccgd_id: ccgdId }),
      })
      if (res.ok) { setAttached(true); setAttachCcgdId(ccgdId) }
    } finally {
      setAttaching(false)
    }
  }

  const safeFilename = `script-${topic.slice(0, 40).replace(/[^a-zA-Z0-9\s]/g, '').trim()}.md`

  return (
    <div className="space-y-6">
      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-lg bg-red-500/10 ring-1 ring-red-500/30 px-4 py-3 text-[13.5px] text-red-300">{error}</div>
        )}

        {/* Niche */}
        <div>
          <label className="block text-[13px] text-slate-300 font-medium mb-1.5">Niche / Topik Channel</label>
          <input
            type="text"
            placeholder="misal: finansial, skincare, gaming, kuliner"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            disabled={!canGenerate}
            maxLength={100}
            className="w-full rounded-lg bg-slate-950/60 ring-1 ring-white/[0.09] focus:ring-blue/50 border-0 px-3 py-2.5 text-[13.5px] text-slate-200 placeholder:text-slate-500 focus:outline-none transition-shadow disabled:opacity-50"
          />
        </div>

        {/* Topic */}
        <div>
          <label className="block text-[13px] text-slate-300 font-medium mb-1.5">Topik Video Spesifik</label>
          <input
            type="text"
            placeholder="misal: 3 cara nabung di gaji 4 juta, review sunscreen SPF50 under 50rb"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={!canGenerate}
            maxLength={200}
            className="w-full rounded-lg bg-slate-950/60 ring-1 ring-white/[0.09] focus:ring-blue/50 border-0 px-3 py-2.5 text-[13.5px] text-slate-200 placeholder:text-slate-500 focus:outline-none transition-shadow disabled:opacity-50"
          />
        </div>

        {/* Platform chips */}
        <div>
          <label className="block text-[13px] text-slate-300 font-medium mb-2">Platform</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handlePlatformChange(p)}
                disabled={!canGenerate}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-medium ring-1 transition-all disabled:opacity-50 ${
                  platform === p
                    ? 'bg-blue/10 text-blue-soft ring-blue/40'
                    : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Duration + Style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] text-slate-300 font-medium mb-1.5">Durasi Target</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              disabled={!canGenerate || !platform}
              className="w-full rounded-lg bg-slate-950/60 ring-1 ring-white/[0.09] focus:ring-blue/50 border-0 px-3 py-2.5 text-[13.5px] text-slate-200 focus:outline-none transition-shadow disabled:opacity-50 appearance-none"
            >
              <option value="" className="bg-[#0F172A]">{platform ? 'Pilih durasi…' : 'Pilih platform dulu'}</option>
              {durations.map((d) => <option key={d} value={d} className="bg-[#0F172A]">{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[13px] text-slate-300 font-medium mb-1.5">Gaya Konten</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              disabled={!canGenerate}
              className="w-full rounded-lg bg-slate-950/60 ring-1 ring-white/[0.09] focus:ring-blue/50 border-0 px-3 py-2.5 text-[13.5px] text-slate-200 focus:outline-none transition-shadow disabled:opacity-50 appearance-none"
            >
              <option value="" className="bg-[#0F172A]">Pilih gaya…</option>
              {STYLES.map((s) => <option key={s} value={s} className="bg-[#0F172A]">{s}</option>)}
            </select>
          </div>
        </div>

        {/* Attach to CCGD */}
        {ccgds.length > 0 && (
          <div>
            <label className="block text-[13px] text-slate-300 font-medium mb-1.5">
              Tautkan ke CCGD <span className="text-faint font-normal">(opsional)</span>
            </label>
            <select
              value={attachCcgdId}
              onChange={(e) => setAttachCcgdId(e.target.value)}
              disabled={!canGenerate}
              className="w-full rounded-lg bg-slate-950/60 ring-1 ring-white/[0.09] focus:ring-blue/50 border-0 px-3 py-2.5 text-[13.5px] text-slate-200 focus:outline-none transition-shadow disabled:opacity-50 appearance-none"
            >
              <option value="" className="bg-[#0F172A]">Tidak ditautkan</option>
              {ccgds.map((c) => <option key={c.id} value={c.id} className="bg-[#0F172A]">{c.title}</option>)}
            </select>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={!isValid || !canGenerate || loading}
          className="w-full flex items-center justify-center gap-2.5 rounded-lg py-3.5 text-[15px] font-semibold transition-all ring-1 disabled:cursor-not-allowed enabled:bg-orange enabled:text-white enabled:ring-orange/60 enabled:hover:bg-orange-hov enabled:btn-primary disabled:bg-white/[0.04] disabled:text-mute disabled:ring-white/[0.08]"
        >
          {loading ? (
            <><SpinIcon /> Generating script…</>
          ) : (
            <>
              Generate Script
              {canGenerate && quotaRemaining !== -1 && <span className="font-mono text-[12px] opacity-70">({quotaRemaining} tersisa)</span>}
              {canGenerate && quotaRemaining === -1 && <span className="font-mono text-[12px] opacity-70">(∞)</span>}
            </>
          )}
        </button>
        {loading && <p className="text-center text-[12.5px] text-faint">AI sedang menulis script — jangan tutup tab ini.</p>}
      </form>

      {/* Result */}
      {result && (
        <div className="space-y-4">
          {/* Script header */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              <span className="text-[13.5px] font-semibold text-white">Script siap</span>
              {attached && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/25">
                  Tautkan ke CCGD ✓
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleGenerateStoryboard}
                disabled={storyboardLoading}
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium text-blue-soft bg-blue/[0.07] ring-1 ring-blue/25 hover:ring-blue/50 hover:bg-blue/[0.12] transition-all disabled:opacity-60"
              >
                {storyboardLoading ? <><SpinIcon /> Storyboard…</> : <>
                  <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="14" height="10" rx="1.5"/><path d="M6 6l4 3-4 3V6z" fill="currentColor" stroke="none"/></svg>
                  Storyboard
                </>}
              </button>
              {!attached && ccgds.length > 0 && (
                <select
                  value={attachCcgdId}
                  onChange={(e) => handleAttach(e.target.value)}
                  disabled={attaching}
                  className="rounded-lg bg-slate-950/60 ring-1 ring-white/[0.09] border-0 px-3 py-2 text-[12.5px] text-slate-300 focus:outline-none appearance-none disabled:opacity-50"
                >
                  <option value="">Tautkan ke CCGD…</option>
                  {ccgds.map((c) => <option key={c.id} value={c.id}>{c.title.slice(0, 40)}</option>)}
                </select>
              )}
              <DownloadCopyBar content={result.content_markdown} filename={safeFilename} />
            </div>
          </div>

          {/* Script content */}
          <div className="rounded-2xl bg-panel/60 ring-1 ring-white/[0.06] p-5 sm:p-7">
            <div className="ccgd-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.content_markdown}</ReactMarkdown>
            </div>
          </div>

          {/* Storyboard */}
          {storyboardOpen && (
            <div className="space-y-3">
              <button
                onClick={() => setStoryboardOpen(false)}
                className="flex items-center gap-2 text-[12.5px] text-faint hover:text-slate-300 transition-colors"
              >
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 13V3M3.5 8.5l4.5-4.5L12.5 8.5"/></svg>
                Sembunyikan storyboard
              </button>

              <div className="rounded-2xl bg-panel/60 ring-1 ring-blue/20 p-5 sm:p-7">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 grid place-items-center rounded-md bg-blue/10 ring-1 ring-blue/20">
                      <svg viewBox="0 0 16 16" className="w-4 h-4 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="14" height="10" rx="1.5"/><path d="M6 6l4 3-4 3V6z" fill="currentColor" stroke="none"/></svg>
                    </div>
                    <span className="text-[14px] font-semibold text-white">Storyboard</span>
                  </div>
                  {storyboard && (
                    <DownloadCopyBar
                      content={storyboard}
                      filename={safeFilename.replace('.md', '-storyboard.md')}
                    />
                  )}
                </div>
                {storyboardLoading ? (
                  <div className="flex items-center gap-3 py-6 text-faint">
                    <SpinIcon /> <span className="text-[13.5px]">Generating storyboard…</span>
                  </div>
                ) : storyboard ? (
                  <div className="ccgd-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{storyboard}</ReactMarkdown>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* Quick action */}
          <div className="flex justify-end pt-1">
            <button
              onClick={() => { setResult(null); setStoryboard(null); setTopic(''); setError(null) }}
              className="text-[13px] text-faint hover:text-slate-300 transition-colors"
            >
              ← Buat script lain
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
