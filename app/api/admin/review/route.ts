import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { isAllowedValue, isValidUUID, ALLOWED_ACTIONS } from '@/lib/sanitize'
import { sendPartnerReviewedEmail } from '@/lib/email'
import type { AdminReviewRequest } from '@/types/api'

const CASHBACK_AMOUNT = 25000 // Rp 25.000 per approved video

export async function POST(request: Request) {
  try {
    const svc = await createServiceClient()

    const { data: { user } } = await svc.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    const adminEmails = (process.env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim())
    if (!adminEmails.includes(user.email ?? '')) {
      return NextResponse.json({ error: 'Forbidden', code: 'forbidden' }, { status: 403 })
    }

    let body: AdminReviewRequest
    try { body = await request.json() }
    catch { return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 }) }

    const { submission_id, action, reason } = body
    if (!submission_id || !action || !isAllowedValue(action, ALLOWED_ACTIONS)) {
      return NextResponse.json({ error: 'submission_id dan action (approve/reject) wajib diisi.', code: 'validation_error' }, { status: 400 })
    }

    if (!isValidUUID(submission_id)) {
      return NextResponse.json({ error: 'submission_id tidak valid.', code: 'validation_error' }, { status: 400 })
    }

    // Fetch submission
    const { data: submission, error: fetchErr } = await svc
      .from('partner_submissions')
      .select('id, user_id, status')
      .eq('id', submission_id)
      .single()

    if (fetchErr || !submission) {
      return NextResponse.json({ error: 'Submission tidak ditemukan.', code: 'not_found' }, { status: 404 })
    }

    if (submission.status !== 'pending_review') {
      return NextResponse.json({ error: 'Submission sudah direview.', code: 'already_reviewed' }, { status: 409 })
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected'

    // Update submission status
    const { error: updateErr } = await svc
      .from('partner_submissions')
      .update({
        status: newStatus,
        rejection_reason: action === 'reject' ? (reason ?? 'Tidak memenuhi syarat.') : null,
        cashback_amount: action === 'approve' ? CASHBACK_AMOUNT : 0,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id,
      })
      .eq('id', submission_id)

    if (updateErr) {
      console.error('[admin/review] update error:', updateErr)
      return NextResponse.json({ error: 'Gagal mengupdate submission.', code: 'db_error' }, { status: 500 })
    }

    // If approved, add credit to user's profile balance
    if (action === 'approve') {
      const { data: profile } = await svc
        .from('profiles')
        .select('credit_balance')
        .eq('id', submission.user_id)
        .single()

      if (profile) {
        await svc
          .from('profiles')
          .update({ credit_balance: profile.credit_balance + CASHBACK_AMOUNT })
          .eq('id', submission.user_id)
      }
    }

    // Send review result email to user — fire-and-forget
    try {
      const { data: submissionFull } = await svc
        .from('partner_submissions')
        .select('video_url')
        .eq('id', submission_id)
        .single()

      const { data: authUser } = await svc.auth.admin.getUserById(submission.user_id)
      if (authUser?.user?.email && submissionFull) {
        const { data: profile } = await svc
          .from('profiles')
          .select('full_name')
          .eq('id', submission.user_id)
          .single()

        void sendPartnerReviewedEmail({
          to: authUser.user.email,
          name: profile?.full_name ?? authUser.user.email.split('@')[0],
          videoUrl: submissionFull.video_url,
          status: action === 'approve' ? 'approved' : 'rejected',
          reason: action === 'reject' ? (reason ?? undefined) : undefined,
          cashbackAmount: action === 'approve' ? CASHBACK_AMOUNT : undefined,
        })
      }
    } catch (emailErr) {
      console.error('[admin/review] email error:', emailErr)
    }

    return NextResponse.json({
      data: {
        submission_id,
        status: newStatus,
        cashback_amount: action === 'approve' ? CASHBACK_AMOUNT : 0,
      },
    })
  } catch (err) {
    console.error('[admin/review]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan.', code: 'internal_error' }, { status: 500 })
  }
}

// GET — fetch all submissions for admin dashboard
export async function GET() {
  try {
    const svc = await createServiceClient()

    const { data: { user } } = await svc.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    const adminEmails = (process.env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim())
    if (!adminEmails.includes(user.email ?? '')) {
      return NextResponse.json({ error: 'Forbidden', code: 'forbidden' }, { status: 403 })
    }

    const { data: submissions, error } = await svc
      .from('partner_submissions')
      .select('*')
      .order('submitted_at', { ascending: false })
      .limit(100)

    if (error) {
      return NextResponse.json({ error: 'Gagal memuat submissions.', code: 'db_error' }, { status: 500 })
    }

    // Enrich with user emails
    const userIds = Array.from(new Set(submissions.map((s: { user_id: string }) => s.user_id)))
    const { data: users } = await svc.auth.admin.listUsers()
    const userMap: Record<string, string> = {}
    if (users?.users) {
      for (const u of users.users) {
        if (userIds.includes(u.id)) {
          userMap[u.id] = u.email ?? 'Unknown'
        }
      }
    }

    const enriched = submissions.map((s: { user_id: string }) => ({
      ...s,
      user_email: userMap[s.user_id] ?? 'Unknown',
    }))

    return NextResponse.json({ data: enriched })
  } catch (err) {
    console.error('[admin/review GET]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan.', code: 'internal_error' }, { status: 500 })
  }
}
