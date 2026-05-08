'use client'

import { useEffect, useState, useCallback } from 'react'
import type { PartnerSubmission } from '@/types/database'

type SubmissionWithEmail = PartnerSubmission & { user_email: string }
type FilterTab = 'all' | 'pending_review' | 'approved' | 'rejected' | 'below_threshold'

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending_review: { label: 'Pending', color: 'bg-yellow-500/15 text-yellow-400 ring-yellow-500/30' },
  approved: { label: 'Approved', color: 'bg-green-500/15 text-green-400 ring-green-500/30' },
  rejected: { label: 'Rejected', color: 'bg-red-500/15 text-red-400 ring-red-500/30' },
  below_threshold: { label: 'Below Threshold', color: 'bg-slate-500/15 text-slate-400 ring-slate-500/30' },
}

const PLATFORM_ICONS: Record<string, string> = {
  tiktok: 'TikTok',
  youtube: 'YouTube',
  instagram: 'Instagram',
}

function StatusBadge({ status }: { status: string }) {
  const info = STATUS_LABELS[status] ?? { label: status, color: 'bg-slate-500/15 text-slate-400 ring-slate-500/30' }
  return (
    <span className={`text-[10.5px] font-bold tracking-wide px-2 py-0.5 rounded ring-1 ${info.color}`}>
      {info.label.toUpperCase()}
    </span>
  )
}

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState<SubmissionWithEmail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterTab>('pending_review')
  const [processing, setProcessing] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectTarget, setRejectTarget] = useState<string | null>(null)

  const fetchSubmissions = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/review')
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setSubmissions(json.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSubmissions() }, [fetchSubmissions])

  async function handleAction(submissionId: string, action: 'approve' | 'reject', reason?: string) {
    setProcessing(submissionId)
    try {
      const res = await fetch('/api/admin/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submission_id: submissionId, action, reason }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)

      // Update local state
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === submissionId
            ? { ...s, status: json.data.status, cashback_amount: json.data.cashback_amount, reviewed_at: new Date().toISOString() }
            : s
        )
      )
      setRejectTarget(null)
      setRejectReason('')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal memproses.')
    } finally {
      setProcessing(null)
    }
  }

  const filtered = filter === 'all' ? submissions : submissions.filter((s) => s.status === filter)

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    { key: 'pending_review', label: 'Pending', count: submissions.filter((s) => s.status === 'pending_review').length },
    { key: 'approved', label: 'Approved', count: submissions.filter((s) => s.status === 'approved').length },
    { key: 'rejected', label: 'Rejected', count: submissions.filter((s) => s.status === 'rejected').length },
    { key: 'below_threshold', label: 'Below Threshold', count: submissions.filter((s) => s.status === 'below_threshold').length },
    { key: 'all', label: 'Semua', count: submissions.length },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-5 h-5 border-2 border-blue/30 border-t-blue rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
        <p className="text-red-400 text-[14px]">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`text-[12.5px] font-medium px-3 py-1.5 rounded-lg transition-all ${
              filter === tab.key
                ? 'bg-blue/10 text-blue-soft ring-1 ring-blue/30'
                : 'text-mute hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {tab.label}
            <span className="ml-1.5 text-[11px] text-faint">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Submissions list */}
      {filtered.length === 0 ? (
        <div className="bg-panel/60 rounded-xl border border-white/[0.06] p-10 text-center">
          <p className="text-mute text-[14px]">Tidak ada submission.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((sub) => (
            <div
              key={sub.id}
              className="bg-panel/60 rounded-xl border border-white/[0.06] p-4 sm:p-5 space-y-3"
            >
              {/* Header row */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={sub.status} />
                    <span className="text-[11px] font-mono text-faint">
                      {PLATFORM_ICONS[sub.platform] ?? sub.platform}
                    </span>
                    {sub.auto_check_failed && (
                      <span className="text-[10px] text-orange font-mono">oEmbed gagal</span>
                    )}
                  </div>
                  <a
                    href={sub.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] text-blue-soft hover:underline break-all"
                  >
                    {sub.video_url}
                  </a>
                </div>

                <div className="text-right shrink-0 space-y-0.5">
                  <p className="text-[11px] text-faint">
                    {new Date(sub.submitted_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  {sub.views_at_submission > 0 && (
                    <p className="text-[11px] text-mute font-mono">{sub.views_at_submission.toLocaleString()} views</p>
                  )}
                </div>
              </div>

              {/* User info */}
              <p className="text-[12px] text-mute">
                <span className="text-faint">User:</span> {sub.user_email}
              </p>

              {/* Rejection reason */}
              {sub.status === 'rejected' && sub.rejection_reason && (
                <p className="text-[12px] text-red-400/80 bg-red-500/5 rounded-lg px-3 py-2">
                  Alasan: {sub.rejection_reason}
                </p>
              )}

              {/* Cashback */}
              {sub.status === 'approved' && sub.cashback_amount > 0 && (
                <p className="text-[12px] text-green-400 font-mono">
                  Cashback: Rp {sub.cashback_amount.toLocaleString('id-ID')}
                </p>
              )}

              {/* Actions for pending_review */}
              {sub.status === 'pending_review' && (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => handleAction(sub.id, 'approve')}
                    disabled={processing === sub.id}
                    className="text-[12.5px] font-medium px-4 py-1.5 rounded-lg bg-green-500/15 text-green-400 ring-1 ring-green-500/30 hover:bg-green-500/25 transition-all disabled:opacity-50"
                  >
                    {processing === sub.id ? 'Proses...' : 'Approve'}
                  </button>
                  {rejectTarget === sub.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Alasan penolakan..."
                        className="flex-1 bg-ink/60 border border-white/10 rounded-lg px-3 py-1.5 text-[12.5px] text-white placeholder:text-faint focus:outline-none focus:ring-1 focus:ring-red-500/40"
                      />
                      <button
                        onClick={() => handleAction(sub.id, 'reject', rejectReason)}
                        disabled={processing === sub.id}
                        className="text-[12.5px] font-medium px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 ring-1 ring-red-500/30 hover:bg-red-500/25 transition-all disabled:opacity-50"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => { setRejectTarget(null); setRejectReason('') }}
                        className="text-[12px] text-faint hover:text-white"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setRejectTarget(sub.id)}
                      className="text-[12.5px] font-medium px-4 py-1.5 rounded-lg bg-red-500/10 text-red-400/70 ring-1 ring-red-500/20 hover:bg-red-500/15 hover:text-red-400 transition-all"
                    >
                      Reject
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
