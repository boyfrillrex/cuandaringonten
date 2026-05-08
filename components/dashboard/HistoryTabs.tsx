'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { CCGD, Script } from '@/types/database'
import { formatDate } from '@/lib/utils'

function EmptyState({ label, href, linkLabel }: { label: string; href: string; linkLabel: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] px-5 py-12 text-center">
      <p className="text-[14px] text-faint">{label}</p>
      <Link href={href} className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-blue-soft hover:text-blue transition-colors">
        {linkLabel} →
      </Link>
    </div>
  )
}

function CCGDCard({ ccgd }: { ccgd: CCGD }) {
  const platforms = ccgd.input_profile?.target_platform?.join(', ') ?? '—'
  return (
    <Link
      href={`/ccgd/${ccgd.id}`}
      className="group flex items-start gap-3 px-4 py-4 hover:bg-white/[0.03] transition-colors border-b border-white/[0.04] last:border-0"
    >
      <div className="w-9 h-9 grid place-items-center rounded-md bg-blue/10 ring-1 ring-blue/20 shrink-0 mt-0.5">
        <svg viewBox="0 0 16 16" className="w-4 h-4 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h12M2 6h8M2 9h10M2 12h6"/></svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium text-slate-200 truncate group-hover:text-white transition-colors">{ccgd.title}</p>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
          <span className="text-[11.5px] text-faint font-mono">{platforms}</span>
          <span className="text-[11.5px] text-faint">{formatDate(ccgd.created_at)}</span>
        </div>
      </div>
      <svg viewBox="0 0 16 16" className="w-4 h-4 text-faint group-hover:text-slate-400 transition-colors mt-1 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5"/></svg>
    </Link>
  )
}

function ScriptCard({ script }: { script: Script }) {
  return (
    <Link
      href={`/history?tab=script`}
      className="group flex items-start gap-3 px-4 py-4 hover:bg-white/[0.03] transition-colors border-b border-white/[0.04] last:border-0"
    >
      <div className="w-9 h-9 grid place-items-center rounded-md bg-orange/10 ring-1 ring-orange/20 shrink-0 mt-0.5">
        <svg viewBox="0 0 16 16" className="w-4 h-4 text-orange" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2h8l3 3v9a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z"/><path d="M11 2v4h4"/></svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium text-slate-200 truncate group-hover:text-white transition-colors">{script.video_topic}</p>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
          <span className="text-[11.5px] text-faint font-mono">{script.target_platform}</span>
          <span className="text-[11.5px] text-faint">{script.niche}</span>
          <span className="text-[11.5px] text-faint">{formatDate(script.created_at)}</span>
        </div>
      </div>
      <svg viewBox="0 0 16 16" className="w-4 h-4 text-faint group-hover:text-slate-400 transition-colors mt-1 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5"/></svg>
    </Link>
  )
}

export default function HistoryTabs({
  activeTab,
  ccgds,
  scripts,
}: {
  activeTab: 'ccgd' | 'script'
  ccgds: CCGD[]
  scripts: Script[]
}) {
  const router = useRouter()

  return (
    <div>
      {/* Tab switcher */}
      <div className="flex gap-1 p-1 rounded-xl bg-panel/60 ring-1 ring-white/[0.06] w-fit mb-5">
        <button
          onClick={() => router.push('/history')}
          className={`px-4 py-2 rounded-lg text-[13.5px] font-medium transition-all ${
            activeTab === 'ccgd'
              ? 'bg-blue/10 text-blue-soft ring-1 ring-blue/20'
              : 'text-mute hover:text-white'
          }`}
        >
          CCGD
          <span className={`ml-2 text-[11px] font-mono px-1.5 py-0.5 rounded ${
            activeTab === 'ccgd' ? 'bg-blue/20 text-blue-soft' : 'bg-white/[0.06] text-faint'
          }`}>
            {ccgds.length}
          </span>
        </button>
        <button
          onClick={() => router.push('/history?tab=script')}
          className={`px-4 py-2 rounded-lg text-[13.5px] font-medium transition-all ${
            activeTab === 'script'
              ? 'bg-blue/10 text-blue-soft ring-1 ring-blue/20'
              : 'text-mute hover:text-white'
          }`}
        >
          Script
          <span className={`ml-2 text-[11px] font-mono px-1.5 py-0.5 rounded ${
            activeTab === 'script' ? 'bg-blue/20 text-blue-soft' : 'bg-white/[0.06] text-faint'
          }`}>
            {scripts.length}
          </span>
        </button>
      </div>

      {/* CCGD list */}
      {activeTab === 'ccgd' && (
        <>
          {ccgds.length === 0 ? (
            <EmptyState
              label="Belum ada CCGD. Buat yang pertama sekarang."
              href="/generate"
              linkLabel="Buat CCGD"
            />
          ) : (
            <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.05] overflow-hidden">
              {ccgds.map((ccgd) => <CCGDCard key={ccgd.id} ccgd={ccgd} />)}
            </div>
          )}
        </>
      )}

      {/* Script list */}
      {activeTab === 'script' && (
        <>
          {scripts.length === 0 ? (
            <EmptyState
              label="Belum ada script. Buat script pertama kamu."
              href="/script"
              linkLabel="Buat Script"
            />
          ) : (
            <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.05] overflow-hidden">
              {scripts.map((script) => <ScriptCard key={script.id} script={script} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}
