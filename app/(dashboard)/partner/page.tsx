import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import PartnerForm from '@/components/dashboard/PartnerForm'

export const metadata: Metadata = { title: 'Partner Program — cuandaringonten' }

export default async function PartnerPage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch subscription status
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('payment_status, plan')
    .eq('user_id', user.id)
    .single()

  const hasActivePlan = sub && (sub.payment_status === 'active' || sub.plan === 'coba_dulu')

  // Fetch user's submissions
  const { data: submissions } = await supabase
    .from('partner_submissions')
    .select('*')
    .eq('user_id', user.id)
    .order('submitted_at', { ascending: false })
    .limit(20)

  // Fetch credit balance
  const { data: profile } = await supabase
    .from('profiles')
    .select('credit_balance')
    .eq('id', user.id)
    .single()

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Partner Program</h1>
        <p className="text-[13.5px] text-mute leading-relaxed">
          Submit video konten kamu yang dibuat menggunakan CCGD dari cuandaringonten.
          Setelah direview admin, kamu akan mendapatkan <span className="text-orange font-medium">cashback Rp 25.000</span> per video yang disetujui.
        </p>
      </div>

      {/* Credit balance card */}
      <div className="bg-panel/60 rounded-xl border border-white/[0.06] p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-faint uppercase tracking-wide font-medium">Saldo Credit</p>
            <p className="text-2xl font-semibold font-mono text-orange mt-1">
              Rp {(profile?.credit_balance ?? 0).toLocaleString('id-ID')}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange/10 ring-1 ring-orange/30 grid place-items-center">
            <svg viewBox="0 0 16 16" className="w-5 h-5 text-orange" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="8" cy="8" r="7"/>
              <path d="M8 4v8M5.5 6h4a1 1 0 010 2h-3a1 1 0 000 2h4"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Submit form */}
      <PartnerForm hasActivePlan={hasActivePlan ?? false} />

      {/* Submission history */}
      <div className="space-y-3">
        <h2 className="text-[15px] font-semibold">Riwayat Submission</h2>

        {(!submissions || submissions.length === 0) ? (
          <div className="bg-panel/40 rounded-xl border border-white/[0.06] p-8 text-center">
            <p className="text-mute text-[13.5px]">Belum ada submission. Submit video pertamamu di atas!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {submissions.map((sub) => (
              <SubmissionCard key={sub.id} submission={sub} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending_review: { label: 'Menunggu Review', color: 'bg-yellow-500/15 text-yellow-400 ring-yellow-500/30' },
  approved: { label: 'Disetujui', color: 'bg-green-500/15 text-green-400 ring-green-500/30' },
  rejected: { label: 'Ditolak', color: 'bg-red-500/15 text-red-400 ring-red-500/30' },
  below_threshold: { label: 'Gagal Verifikasi', color: 'bg-slate-500/15 text-slate-400 ring-slate-500/30' },
}

function SubmissionCard({ submission }: { submission: {
  id: string
  video_url: string
  platform: string
  status: string
  cashback_amount: number
  rejection_reason: string | null
  submitted_at: string
} }) {
  const status = STATUS_CONFIG[submission.status] ?? { label: submission.status, color: 'bg-slate-500/15 text-slate-400 ring-slate-500/30' }
  const platformLabel = submission.platform === 'tiktok' ? 'TikTok' : submission.platform === 'youtube' ? 'YouTube' : 'Instagram'

  return (
    <div className="bg-panel/60 rounded-xl border border-white/[0.06] p-4 space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold tracking-wide px-2 py-0.5 rounded ring-1 ${status.color}`}>
              {status.label.toUpperCase()}
            </span>
            <span className="text-[11px] text-faint font-mono">{platformLabel}</span>
          </div>
          <a
            href={submission.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[13px] text-blue-soft hover:underline break-all block"
          >
            {submission.video_url}
          </a>
        </div>
        <span className="text-[11px] text-faint shrink-0">
          {new Date(submission.submitted_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
        </span>
      </div>

      {submission.status === 'rejected' && submission.rejection_reason && (
        <p className="text-[12px] text-red-400/80 bg-red-500/5 rounded-lg px-3 py-2">
          {submission.rejection_reason}
        </p>
      )}

      {submission.status === 'approved' && submission.cashback_amount > 0 && (
        <p className="text-[12px] text-green-400 font-mono">
          +Rp {submission.cashback_amount.toLocaleString('id-ID')}
        </p>
      )}
    </div>
  )
}
