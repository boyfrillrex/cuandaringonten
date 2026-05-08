import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createServerClient } from '@/lib/supabase/server'
import RevisionChat from '@/components/dashboard/RevisionChat'
import type { CCGD, Revision } from '@/types/database'

export const metadata: Metadata = { title: 'Revisi CCGD' }

export default async function RevisePage({ params }: { params: { id: string } }) {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [ccgdRes, revisionsRes, subRes] = await Promise.all([
    supabase
      .from('ccgds')
      .select('id, title, content_markdown, input_profile')
      .eq('id', params.id)
      .eq('user_id', user.id)
      .single(),
    supabase
      .from('revisions')
      .select('*')
      .eq('ccgd_id', params.id)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true }),
    supabase
      .from('subscriptions')
      .select('quota_revise_remaining, payment_status, plan')
      .eq('user_id', user.id)
      .single(),
  ])

  if (!ccgdRes.data) notFound()

  const ccgd = ccgdRes.data as CCGD
  const revisions = (revisionsRes.data ?? []) as Revision[]
  const sub = subRes.data

  const hasQuota = sub?.quota_revise_remaining !== 0
  const isActive = sub?.payment_status === 'active' || sub?.plan === 'coba_dulu'
  const canRevise = hasQuota && isActive

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <Link
          href={`/ccgd/${params.id}`}
          className="inline-flex items-center gap-1.5 text-[12.5px] text-faint hover:text-slate-300 transition-colors mb-3"
        >
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13L5 8l5-5"/></svg>
          Kembali ke CCGD
        </Link>
        <h1 className="text-[20px] sm:text-[24px] font-bold text-white tracking-tightish leading-tight">
          Revisi: {ccgd.title}
        </h1>
        <div className="mt-2 flex flex-wrap gap-3 items-center">
          <span className="text-[12.5px] text-faint">
            {revisions.length} revisi sebelumnya
          </span>
          {sub?.quota_revise_remaining !== -1 && (
            <span className={`text-[12px] font-mono px-2 py-0.5 rounded ring-1 ${
              !hasQuota
                ? 'bg-red-500/10 text-red-400 ring-red-500/25'
                : 'bg-white/[0.04] text-faint ring-white/[0.08]'
            }`}>
              {hasQuota ? `${sub?.quota_revise_remaining} revisi tersisa` : 'Kuota habis'}
            </span>
          )}
          {sub?.quota_revise_remaining === -1 && (
            <span className="text-[12px] font-mono px-2 py-0.5 rounded bg-blue/10 text-blue-soft ring-1 ring-blue/25">∞ revisi</span>
          )}
        </div>
      </div>

      {!isActive && (
        <div className="rounded-xl bg-orange/10 ring-1 ring-orange/30 px-5 py-4">
          <p className="text-[14px] text-orange font-medium">Paket tidak aktif</p>
          <p className="mt-1 text-[13px] text-mute">
            <a href="/pricing" className="text-orange underline underline-offset-2">Pilih paket →</a>
          </p>
        </div>
      )}

      {isActive && !hasQuota && (
        <div className="rounded-xl bg-red-500/10 ring-1 ring-red-500/30 px-5 py-4">
          <p className="text-[14px] text-red-400 font-medium">Kuota revisi habis</p>
          <p className="mt-1 text-[13px] text-mute">
            <a href="/pricing" className="text-blue-soft underline underline-offset-2">Upgrade paket →</a>
          </p>
        </div>
      )}

      <RevisionChat
        ccgdId={ccgd.id}
        ccgdTitle={ccgd.title}
        ccgdContent={ccgd.content_markdown}
        initialRevisions={revisions}
        canRevise={canRevise}
      />
    </div>
  )
}
