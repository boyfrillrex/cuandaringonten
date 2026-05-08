'use client'

import { useState } from 'react'

export default function CCGDDownload({ content, title }: { content: string; title: string }) {
  const [copied, setCopied] = useState(false)

  function handleDownload() {
    const blob = new Blob([content], { type: 'text/markdown; charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.slice(0, 60).replace(/[^a-zA-Z0-9\s-]/g, '').trim()}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard not available
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleCopy}
        className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium text-slate-300 bg-white/[0.05] ring-1 ring-white/[0.09] hover:ring-white/[0.18] hover:bg-white/[0.08] transition-all"
        title="Salin markdown"
      >
        {copied ? (
          <>
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 8l3.5 3.5 7-7"/></svg>
            <span className="text-emerald-400">Disalin</span>
          </>
        ) : (
          <>
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="9" height="11" rx="1.5"/><path d="M3 4H2.5A1.5 1.5 0 001 5.5v8A1.5 1.5 0 002.5 15h7A1.5 1.5 0 0011 13.5V13"/></svg>
            Salin
          </>
        )}
      </button>
      <button
        onClick={handleDownload}
        className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium text-slate-300 bg-white/[0.05] ring-1 ring-white/[0.09] hover:ring-white/[0.18] hover:bg-white/[0.08] transition-all"
        title="Unduh sebagai .md"
      >
        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v9M4.5 7l3.5 3.5L11.5 7M1 12v1.5A1.5 1.5 0 002.5 15h11a1.5 1.5 0 001.5-1.5V12"/></svg>
        .md
      </button>
    </div>
  )
}
