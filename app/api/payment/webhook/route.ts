import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { createServiceClient } from '@/lib/supabase/server'
import { sendPaymentSuccessEmail } from '@/lib/email'

// Quota to apply per plan on successful payment
const PLAN_QUOTAS: Record<string, {
  quota_generate_remaining: number
  quota_script_remaining: number
  quota_revise_remaining: number
  billing_type: 'one_time' | 'monthly'
}> = {
  coba_dulu: {
    quota_generate_remaining: 2,
    quota_script_remaining: 5,
    quota_revise_remaining: 5,
    billing_type: 'one_time',
  },
  creator: {
    quota_generate_remaining: 5,
    quota_script_remaining: 10,
    quota_revise_remaining: 100,
    billing_type: 'monthly',
  },
  pro: {
    quota_generate_remaining: -1,
    quota_script_remaining: -1,
    quota_revise_remaining: -1,
    billing_type: 'monthly',
  },
}

function verifySignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string,
  incomingSignature: string
): boolean {
  const hash = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex')
  return hash === incomingSignature
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      order_id,
      transaction_status,
      fraud_status,
      status_code,
      gross_amount,
      signature_key,
    } = body

    if (!order_id || !transaction_status) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    // Signature is always required — reject any webhook without it
    if (!signature_key || !status_code || !gross_amount) {
      console.warn('[webhook] Missing required fields:', { order_id, has_sig: !!signature_key })
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY!
    const valid = verifySignature(order_id, status_code, gross_amount, serverKey, signature_key)
    if (!valid) {
      console.error('[webhook] Invalid signature for order:', order_id)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 403 })
    }

    const supabase = await createServiceClient()

    // Find subscription by order_id
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('id, user_id, plan, addon_script_remaining')
      .eq('midtrans_order_id', order_id)
      .single()

    if (!sub) {
      console.error('[webhook] Subscription not found for order:', order_id)
      return NextResponse.json({ ok: true }) // Acknowledge but skip
    }

    const isSuccess =
      (transaction_status === 'settlement' || transaction_status === 'capture') &&
      fraud_status !== 'deny'

    const isFailed =
      transaction_status === 'cancel' ||
      transaction_status === 'expire' ||
      transaction_status === 'deny'

    if (isSuccess) {
      // Detect if this is an addon_script order
      const isAddon = order_id.includes('ADDON_SCRIPT')
      const now = new Date()

      if (isAddon) {
        // Add 20 scripts to addon quota
        await supabase
          .from('subscriptions')
          .update({
            addon_script_remaining: (sub.addon_script_remaining ?? 0) + 20,
            payment_status: 'active',
          })
          .eq('id', sub.id)
      } else {
        const plan = sub.plan as keyof typeof PLAN_QUOTAS
        const quotas = PLAN_QUOTAS[plan]
        if (!quotas) {
          console.error('[webhook] Unknown plan:', plan)
          return NextResponse.json({ ok: true })
        }

        const periodEnd = quotas.billing_type === 'monthly'
          ? addMonths(now, 1).toISOString()
          : null

        await supabase
          .from('subscriptions')
          .update({
            payment_status: 'active',
            billing_type: quotas.billing_type,
            quota_generate_remaining: quotas.quota_generate_remaining,
            quota_script_remaining: quotas.quota_script_remaining,
            quota_revise_remaining: quotas.quota_revise_remaining,
            period_start: now.toISOString(),
            period_end: periodEnd,
          })
          .eq('id', sub.id)
      }
    }

    if (isFailed) {
      await supabase
        .from('subscriptions')
        .update({ payment_status: transaction_status === 'expire' ? 'expired' : 'cancelled' })
        .eq('id', sub.id)
    }

    // Send payment success email — fire-and-forget
    if (isSuccess) {
      try {
        const { data: authUser } = await supabase.auth.admin.getUserById(sub.user_id)
        if (authUser?.user?.email) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', sub.user_id)
            .single()

          const isAddon = order_id.includes('ADDON_SCRIPT')
          const planKey = isAddon ? 'addon_script' : (sub.plan ?? 'coba_dulu')
          const amountNum = parseFloat(gross_amount) || 0

          void sendPaymentSuccessEmail({
            to: authUser.user.email,
            name: profile?.full_name ?? authUser.user.email.split('@')[0],
            plan: planKey,
            amount: amountNum,
          })
        }
      } catch (emailErr) {
        console.error('[webhook] Failed to send payment email:', emailErr)
      }
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[webhook]', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
