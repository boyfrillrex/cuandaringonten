'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Revision } from '@/types/database'
import { formatDate } from '@/lib/utils'

const QUICK_PROMPTS = [
  'Buat bagian Niche Blueprint lebih spesifik untuk Indonesia',
  'Persingkat 30-Day Action Plan jadi lebih ringkas',
  'Tambahkan strategi TikTok yang lebih detail',
  'Revisi bagian Monetisasi jadi lebih realistis',
  'Buat tone of voice lebih casual dan relatable',
  'Tambah lebih banyak contoh konten konkret',
]

function SpinIcon() {
  return (
    <svg className="spin w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

interface ChatMessage {
  type: 'user' | 'ai'
  content: string
  revisionId?: string
  isApplied?: boolean
  timestamp: string
}

interface Props {
  ccgdId: string
  ccgdTitle?: string
  ccgdContent: string
  initialRevisions: Revision[]
  canRevise: boolean
}

export default function RevisionChat({
  ccgdId,
  ccgdContent,
  initialRevisions,
  canRevise,
}: Props) {
  const router = useRouter()
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [previewOpen, setPreviewOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [applying, setApplying] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Build initial messages from stored revisions
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    initialRevisions.flatMap((r) => [
      { type: 'user' as const, content: r.user_message, timestamp: r.created_at },
      {
        type: 'ai' as const,
        content: r.ai_response,
        revisionId: r.id,
        isApplied: r.is_applied,
        timestamp: r.created_at,
      },
    ])
  )

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function handleQuickPrompt(prompt: string) {
    setInput(prompt)
    textareaRef.current?.focus()
  }

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault()
    if (!input.trim() || loading || !canRevise) return

    const userMsg = input.trim()
    setInput('')
    setError(null)
    setMessages((prev) => [...prev, { type: 'user', content: userMsg, timestamp: new Date().toISOString() }])
    setLoading(true)

    try {
      const res = await fetch('/api/ccgd/revise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ccgd_id: ccgdId, user_message: userMsg }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Terjadi kesalahan.')
        return
      }
      setMessages((prev) => [
        ...prev,
        {
          type: 'ai',
          content: json.data.ai_response,
          revisionId: json.data.revision_id,
          isApplied: false,
          timestamp: new Date().toISOString(),
        },
      ])
    } catch {
      setError('Koneksi bermasalah. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  async function handleApply(revisionId: string, msgIndex: number) {
    if (applying) return
    setApplying(revisionId)
    setError(null)

    try {
      const res = await fetch('/api/ccgd/revise/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision_id: revisionId, ccgd_id: ccgdId }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Gagal menerapkan revisi.')
        return
      }
      // Mark as applied in local state
      setMessages((prev) =>
        prev.map((m, i) =>
          i === msgIndex ? { ...m, isApplied: true } : m
        )
      )
      // Navigate back to CCGD view after short delay
      setTimeout(() => router.push(`/ccgd/${ccgdId}`), 800)
      router.refresh()
    } catch {
      setError('Koneksi bermasalah.')
    } finally {
      setApplying(null)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const isEmpty = messages.length === 0

  return (
    <div className="flex flex-col gap-4">
      {/* CCGD Preview toggle */}
      <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.06] overflow-hidden">
        <button
          onClick={() => setPreviewOpen((o) => !o)}
          className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-white/[0.03] transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 grid place-items-center rounded-md bg-blue/10 ring-1 ring-blue/20">
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h12M2 6h8M2 9h10M2 12h6"/></svg>
            </div>
            <span className="text-[13.5px] font-medium text-white">Lihat CCGD saat ini</span>
          </div>
          <svg
            viewBox="0 0 16 16"
            className={`w-4 h-4 text-faint transition-transform ${previewOpen ? 'rotate-180' : ''}`}
            fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
          >
            <path d="M3 6l5 5 5-5"/>
          </svg>
        </button>

        {previewOpen && (
          <div className="border-t border-white/[0.06] px-5 py-5 max-h-[400px] overflow-y-auto">
            <div className="ccgd-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{ccgdContent}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>

      {/* Chat area */}
      <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.06] flex flex-col" style={{ minHeight: '480px' }}>
        {/* Messages */}
        <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto max-h-[520px]">
          {isEmpty && (
            <div className="text-center py-8 space-y-3">
              <div className="w-12 h-12 mx-auto grid place-items-center rounded-xl bg-blue/10 ring-1 ring-blue/20">
                <svg viewBox="0 0 24 24" className="w-6 h-6 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
              <div>
                <p className="text-[14px] font-medium text-white">Minta revisi CCGD kamu</p>
                <p className="mt-1 text-[13px] text-faint">Jelaskan bagian yang ingin diubah. AI akan merevisi dan kamu bisa menerapkan perubahannya.</p>
              </div>
              {/* Quick prompts */}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => handleQuickPrompt(p)}
                    disabled={!canRevise}
                    className="px-3 py-1.5 rounded-lg text-[12px] text-slate-300 bg-white/[0.04] ring-1 ring-white/[0.08] hover:bg-white/[0.08] transition-all disabled:opacity-40 text-left"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              {/* Avatar */}
              <div className={`w-7 h-7 shrink-0 grid place-items-center rounded-full ring-1 mt-0.5 ${
                msg.type === 'user'
                  ? 'bg-orange/15 ring-orange/30'
                  : 'bg-blue/15 ring-blue/30'
              }`}>
                {msg.type === 'user' ? (
                  <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-orange" fill="currentColor"><circle cx="8" cy="5" r="3"/><path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6"/></svg>
                ) : (
                  <span className="font-mono text-blue-soft text-[10px] font-bold">AI</span>
                )}
              </div>

              <div className={`flex-1 min-w-0 ${msg.type === 'user' ? 'flex flex-col items-end' : ''}`}>
                {/* Bubble */}
                <div className={`rounded-2xl px-4 py-3 text-[13.5px] leading-[1.65] max-w-[85%] ${
                  msg.type === 'user'
                    ? 'bg-orange/10 ring-1 ring-orange/20 text-slate-200 rounded-tr-sm'
                    : 'bg-white/[0.04] ring-1 ring-white/[0.07] rounded-tl-sm'
                }`}>
                  {msg.type === 'ai' ? (
                    <div className="ccgd-content text-[13px]">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-slate-200">{msg.content}</p>
                  )}
                </div>

                {/* AI message actions */}
                {msg.type === 'ai' && msg.revisionId && (
                  <div className="mt-2 flex items-center gap-2">
                    {msg.isApplied ? (
                      <span className="flex items-center gap-1.5 text-[12px] text-emerald-300">
                        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 8l3.5 3.5 7-7"/></svg>
                        Diterapkan ke CCGD
                      </span>
                    ) : (
                      <button
                        onClick={() => handleApply(msg.revisionId!, i)}
                        disabled={!!applying}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold text-white bg-orange hover:bg-orange-hov ring-1 ring-orange/60 transition-all disabled:opacity-60"
                      >
                        {applying === msg.revisionId ? (
                          <><SpinIcon /> Menerapkan…</>
                        ) : (
                          <>
                            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 8l3.5 3.5 7-7"/></svg>
                            Terapkan ke CCGD
                          </>
                        )}
                      </button>
                    )}
                    <span className="text-[11px] text-faint">{formatDate(msg.timestamp)}</span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <div className="flex gap-3">
              <div className="w-7 h-7 shrink-0 grid place-items-center rounded-full bg-blue/15 ring-1 ring-blue/30 mt-0.5">
                <span className="font-mono text-blue-soft text-[10px] font-bold">AI</span>
              </div>
              <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-white/[0.04] ring-1 ring-white/[0.07] flex items-center gap-2.5 text-[13px] text-faint">
                <SpinIcon />
                AI sedang merevisi dokumen…
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 mb-2 px-4 py-2.5 rounded-lg bg-red-500/10 ring-1 ring-red-500/25 text-[13px] text-red-300">
            {error}
          </div>
        )}

        {/* Input area */}
        <div className="border-t border-white/[0.06] p-3">
          {!isEmpty && messages.length <= 8 && (
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {QUICK_PROMPTS.slice(0, 3).map((p) => (
                <button
                  key={p}
                  onClick={() => handleQuickPrompt(p)}
                  disabled={!canRevise || loading}
                  className="px-2.5 py-1 rounded-md text-[11.5px] text-faint bg-white/[0.03] ring-1 ring-white/[0.06] hover:bg-white/[0.07] hover:text-slate-300 transition-all disabled:opacity-40"
                >
                  {p.slice(0, 40)}…
                </button>
              ))}
            </div>
          )}
          <form onSubmit={handleSend} className="flex gap-2.5 items-end">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                canRevise
                  ? 'Tulis permintaan revisi… (Enter untuk kirim, Shift+Enter untuk baris baru)'
                  : 'Kuota revisi habis'
              }
              disabled={!canRevise || loading}
              rows={2}
              maxLength={500}
              className="flex-1 resize-none rounded-xl bg-slate-950/60 ring-1 ring-white/[0.09] focus:ring-blue/40 border-0 px-3.5 py-3 text-[13.5px] text-slate-200 placeholder:text-slate-500 focus:outline-none transition-shadow disabled:opacity-50 scrollbar-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading || !canRevise}
              className="shrink-0 w-10 h-10 grid place-items-center rounded-xl ring-1 transition-all disabled:opacity-40 enabled:bg-blue/10 enabled:ring-blue/30 enabled:hover:bg-blue/20 disabled:bg-white/[0.03] disabled:ring-white/[0.08]"
            >
              {loading ? (
                <SpinIcon />
              ) : (
                <svg viewBox="0 0 16 16" className="w-4 h-4 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13.5 8H2.5M9 3.5L13.5 8 9 12.5"/>
                </svg>
              )}
            </button>
          </form>
          <p className="mt-1.5 text-[11px] text-faint text-right">{input.length}/500</p>
        </div>
      </div>
    </div>
  )
}
