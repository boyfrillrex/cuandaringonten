import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerClient, createServiceClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/ratelimit'
import { sanitizePromptInput, isValidUUID } from '@/lib/sanitize'
import type { ReviseRequest } from '@/types/api'
import type { Revision } from '@/types/database'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function buildRevisePrompt(
  ccgdContent: string,
  history: Revision[],
  userMessage: string
): string {
  const historyBlock =
    history.length > 0
      ? `\n**Riwayat revisi sebelumnya dalam sesi ini:**\n` +
        history
          .slice(-4) // last 4 exchanges for context
          .map((r) => `User: ${r.user_message}\nAI: ${r.ai_response.slice(0, 300)}…`)
          .join('\n\n')
      : ''

  return `Kamu adalah asisten revisi CCGD (Content Creator Guideline Document) untuk cuandaringonten. Bantu creator Indonesia merevisi dokumen panduan konten mereka.

**CCGD saat ini:**
${ccgdContent.slice(0, 6000)}
${historyBlock}

**Permintaan revisi dari user:**
${userMessage}

Balas dengan:
1. Satu kalimat singkat konfirmasi apa yang kamu ubah.
2. CCGD yang sudah direvisi secara lengkap — pertahankan struktur 7 bagian, format Markdown, dan semua bagian yang tidak diubah.

Penting: Pastikan dokumen yang dihasilkan tetap lengkap, spesifik untuk niche creator ini, dan siap pakai.`
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    // Rate limit: 20 per hour
    const ip = getClientIp(request)
    if (!checkRateLimit(`ccgd-revise:${user.id}:${ip}`, 20, 60 * 60 * 1000)) {
      return NextResponse.json({ error: 'Terlalu banyak request. Coba lagi dalam 1 jam.', code: 'rate_limited' }, { status: 429 })
    }

    // Check quota
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('quota_revise_remaining, payment_status, plan')
      .eq('user_id', user.id)
      .single()

    if (!sub) return NextResponse.json({ error: 'Langganan tidak ditemukan.', code: 'no_subscription' }, { status: 403 })
    if (sub.quota_revise_remaining === 0) {
      return NextResponse.json({ error: 'Kuota revisi kamu sudah habis.', code: 'quota_exhausted' }, { status: 403 })
    }
    if (sub.payment_status !== 'active' && sub.plan !== 'coba_dulu') {
      return NextResponse.json({ error: 'Paket tidak aktif.', code: 'inactive_plan' }, { status: 403 })
    }

    let body: ReviseRequest
    try { body = await request.json() }
    catch { return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 }) }

    const { ccgd_id, user_message } = body
    if (!ccgd_id || !user_message?.trim()) {
      return NextResponse.json({ error: 'ccgd_id dan user_message wajib diisi.', code: 'validation_error' }, { status: 400 })
    }

    if (!isValidUUID(ccgd_id)) {
      return NextResponse.json({ error: 'ccgd_id tidak valid.', code: 'validation_error' }, { status: 400 })
    }

    // Fetch CCGD (RLS: only owner)
    const { data: ccgd } = await supabase
      .from('ccgds')
      .select('content_markdown')
      .eq('id', ccgd_id)
      .eq('user_id', user.id)
      .single()

    if (!ccgd) return NextResponse.json({ error: 'CCGD tidak ditemukan.', code: 'not_found' }, { status: 404 })

    // Fetch recent revision history for this CCGD
    const { data: history } = await supabase
      .from('revisions')
      .select('user_message, ai_response')
      .eq('ccgd_id', ccgd_id)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(4)

    const sanitizedMessage = sanitizePromptInput(user_message, 500)

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: buildRevisePrompt(ccgd.content_markdown, (history ?? []) as Revision[], sanitizedMessage),
      }],
    })

    const contentBlock = message.content[0]
    if (contentBlock.type !== 'text') {
      return NextResponse.json({ error: 'Revisi gagal.', code: 'generation_failed' }, { status: 500 })
    }

    const aiResponse = contentBlock.text

    // Save revision
    const { data: revision, error: insertError } = await supabase
      .from('revisions')
      .insert({
        ccgd_id,
        user_id: user.id,
        user_message: sanitizedMessage,
        ai_response: aiResponse,
        is_applied: false,
      })
      .select('id')
      .single()

    if (insertError || !revision) {
      return NextResponse.json({ error: 'Gagal menyimpan revisi.', code: 'db_error' }, { status: 500 })
    }

    // Decrement quota via service client (subscriptions has no user UPDATE policy)
    if (sub.quota_revise_remaining !== -1) {
      const svc = await createServiceClient()
      await svc
        .from('subscriptions')
        .update({ quota_revise_remaining: Math.max(0, sub.quota_revise_remaining - 1) })
        .eq('user_id', user.id)
    }

    return NextResponse.json({ data: { revision_id: revision.id, ai_response: aiResponse } })
  } catch (err) {
    console.error('[ccgd/revise]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan.', code: 'internal_error' }, { status: 500 })
  }
}
