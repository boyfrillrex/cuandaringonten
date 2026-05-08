import { NextResponse } from 'next/server'
import { Snap } from 'midtrans-client'
import { createServerClient, createServiceClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/ratelimit'
import { isAllowedValue, ALLOWED_PLANS } from '@/lib/sanitize'
import { generateOrderId } from '@/lib/utils'
import type { CreateTransactionRequest } from '@/types/api'

const PLAN_PRICES: Record<string, number> = {
  coba_dulu: 25000,
  creator: 75000,
  pro: 149000,
  addon_script: 29000,
}

function getSnap() {
  return new Snap({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
    serverKey: process.env.MIDTRANS_SERVER_KEY!,
    clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY!,
  })
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    const ip = getClientIp(request)
    if (!checkRateLimit(`payment:${user.id}:${ip}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json({ error: 'Terlalu banyak request.', code: 'rate_limited' }, { status: 429 })
    }

    let body: CreateTransactionRequest
    try { body = await request.json() }
    catch { return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 }) }

    const { plan } = body
    if (!plan || !isAllowedValue(plan, ALLOWED_PLANS) || !PLAN_PRICES[plan]) {
      return NextResponse.json({ error: 'Paket tidak valid.', code: 'validation_error' }, { status: 400 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const orderId = generateOrderId(plan, user.id)
    const grossAmount = PLAN_PRICES[plan]

    const snap = getSnap()
    const transaction = await snap.createTransaction({
      transaction_details: { order_id: orderId, gross_amount: grossAmount },
      customer_details: {
        first_name: profile?.full_name ?? user.email?.split('@')[0] ?? 'User',
        email: user.email ?? '',
      },
      credit_card: { secure: true },
    })

    // Save pending order via service client (subscriptions has no user UPDATE policy)
    const svc = await createServiceClient()
    await svc
      .from('subscriptions')
      .update({
        midtrans_order_id: orderId,
        payment_status: 'pending',
        ...(plan !== 'addon_script' && { plan }),
      })
      .eq('user_id', user.id)

    return NextResponse.json({ data: { snap_token: transaction.token, order_id: orderId } })
  } catch (err) {
    console.error('[create-transaction]', err)
    return NextResponse.json({ error: 'Gagal membuat transaksi.', code: 'internal_error' }, { status: 500 })
  }
}
