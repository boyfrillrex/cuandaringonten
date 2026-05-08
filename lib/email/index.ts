import { Resend } from 'resend'

const FROM = 'cuandaringonten <noreply@cuandaringonten.com>'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

// Lazy singleton — avoid crashing at module load when key is missing
let _resend: Resend | null = null
function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY)
  return _resend
}

export interface SendEmailOptions {
  to: string
  subject: string
  html: string
}

/**
 * Send an email via Resend.
 * Never throws — logs errors silently so email failures don't break main flows.
 */
export async function sendEmail(opts: SendEmailOptions): Promise<void> {
  const resend = getResend()
  if (!resend) {
    console.warn('[email] RESEND_API_KEY not set — skipping email to', opts.to)
    return
  }

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
    })

    if (error) {
      console.error('[email] Resend error:', error)
    }
  } catch (err) {
    console.error('[email] Unexpected error:', err)
  }
}

// ─── Typed email senders ────────────────────────────────────────────────────

export async function sendWelcomeEmail(opts: {
  to: string
  name: string
}) {
  const { welcomeEmail } = await import('./templates/welcome')
  return sendEmail({
    to: opts.to,
    subject: 'Selamat datang di cuandaringonten! 🎉',
    html: welcomeEmail({ name: opts.name, appUrl: APP_URL }),
  })
}

export async function sendPaymentSuccessEmail(opts: {
  to: string
  name: string
  plan: string
  amount: number
}) {
  const { paymentSuccessEmail } = await import('./templates/payment-success')
  return sendEmail({
    to: opts.to,
    subject: 'Pembayaran berhasil — paket aktif!',
    html: paymentSuccessEmail({ ...opts, appUrl: APP_URL }),
  })
}

export async function sendCCGDGeneratedEmail(opts: {
  to: string
  name: string
  ccgdTitle: string
  ccgdId: string
}) {
  const { ccgdGeneratedEmail } = await import('./templates/ccgd-generated')
  return sendEmail({
    to: opts.to,
    subject: `CCGD kamu siap: ${opts.ccgdTitle}`,
    html: ccgdGeneratedEmail({ ...opts, appUrl: APP_URL }),
  })
}

export async function sendPartnerSubmittedEmail(opts: {
  to: string
  name: string
  videoUrl: string
  platform: string
}) {
  const { partnerSubmittedEmail } = await import('./templates/partner-submitted')
  return sendEmail({
    to: opts.to,
    subject: 'Video kamu sudah disubmit ke Partner Program',
    html: partnerSubmittedEmail({ ...opts, appUrl: APP_URL }),
  })
}

export async function sendPartnerReviewedEmail(opts: {
  to: string
  name: string
  videoUrl: string
  status: 'approved' | 'rejected'
  reason?: string
  cashbackAmount?: number
}) {
  const { partnerReviewedEmail } = await import('./templates/partner-reviewed')
  const subject = opts.status === 'approved'
    ? '🎉 Video kamu disetujui — cashback masuk!'
    : 'Update status video Partner Program kamu'
  return sendEmail({
    to: opts.to,
    subject,
    html: partnerReviewedEmail({ ...opts, appUrl: APP_URL }),
  })
}
