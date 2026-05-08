import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createServerClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import CCGDContent from '@/components/dashboard/CCGDContent'
import CCGDDownload from '@/components/dashboard/CCGDDownload'
import type { CCGD } from '@/types/database'

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'CCGD' }
}

export default async function CCGDPage({ params }: { params: { id: string } }) {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: ccgd } = await supabase
    .from('ccgds')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (!ccgd) notFound()

  const doc = ccgd as CCGD
  const platforms = doc.input_profile?.target_platform?.join(' · ') ?? '—'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <Link href="/history" className="inline-flex items-center gap-1.5 text-[12.5px] text-faint hover:text-slate-300 transition-colors mb-3">
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13L5 8l5-5"/></svg>
            Riwayat
          </Link>
          <h1 className="text-[20px] sm:text-[24px] font-bold text-white tracking-tightish leading-tight">
            {doc.title}
          </h1>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-faint">
            <span>{platforms}</span>
            <span>{formatDate(doc.created_at)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/ccgd/${params.id}/revise`}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium text-blue-soft bg-blue/[0.07] ring-1 ring-blue/25 hover:ring-blue/50 hover:bg-blue/[0.12] transition-all"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 8a6 6 0 1 1 1.5 4M2 12V8h4"/></svg>
            Revisi
          </Link>
          <CCGDDownload content={doc.content_markdown} title={doc.title} />
        </div>
      </div>

      {/* Input profile pills */}
      <div className="flex flex-wrap gap-2">
        {[
          doc.input_profile?.interest_category,
          doc.input_profile?.experience_level,
          doc.input_profile?.time_available,
          doc.input_profile?.monetization_goal,
        ].filter(Boolean).map((tag, i) => (
          <span key={i} className="px-2.5 py-1 rounded-md text-[11.5px] font-mono bg-white/[0.04] ring-1 ring-white/[0.08] text-slate-300">
            {tag}
          </span>
        ))}
      </div>

      {/* CCGD content */}
      <div className="rounded-2xl bg-panel/60 ring-1 ring-white/[0.06] p-5 sm:p-7 lg:p-8">
        <CCGDContent markdown={doc.content_markdown} />
      </div>

      {/* Bottom actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <Link
          href="/generate"
          className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-orange hover:text-orange-hov transition-colors"
        >
          <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v14M1 8h14"/></svg>
          Buat CCGD baru
        </Link>
        <Link
          href="/script"
          className="inline-flex items-center gap-2 text-[13.5px] font-medium text-blue-soft hover:text-blue transition-colors"
        >
          Buat script dari CCGD ini →
        </Link>
      </div>
    </div>
  )
}
