import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/ratelimit'
import { sanitizeUrl } from '@/lib/sanitize'
import { sendPartnerSubmittedEmail } from '@/lib/email'
import type { PartnerSubmitRequest } from '@/types/api'

const VIEW_THRESHOLD = 1000

async function fetchViewsViaOEmbed(url: string, platform: 'tiktok' | 'youtube' | 'instagram'): Promise<number | null> {
  try {
    let oembedUrl: string
    if (platform === 'tiktok') {
      oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`
    } else if (platform === 'youtube') {
      oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
    } else {
      return null
    }

    const res = await fetch(oembedUrl, {
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'cuandaringonten/1.0' },
    })

    if (!res.ok) return null

    const data = await res.json()

    // TikTok oEmbed doesn't return view count, but we can check if the video exists
    // YouTube oEmbed also doesn't expose view count
    // For MVP, we validate the URL is real and let admin manually review
    if (data.title || data.author_name) {
      return 0 // Valid video but views unknown via oEmbed — send to admin review
    }

    return null
  } catch {
    return null
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    const ip = getClientIp(request)
    if (!checkRateLimit(`partner-submit:${user.id}:${ip}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json({ error: 'Terlalu banyak submit. Coba lagi dalam 1 jam.', code: 'rate_limited' }, { status: 429 })
    }

    // Must have an active subscription
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('payment_status, plan')
      .eq('user_id', user.id)
      .single()

    if (!sub || (sub.payment_status !== 'active' && sub.plan !== 'coba_dulu')) {
      return NextResponse.json({ error: 'Kamu perlu paket aktif untuk submit video Partner.', code: 'inactive_plan' }, { status: 403 })
    }

    let body: PartnerSubmitRequest
    try { body = await request.json() }
    catch { return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 }) }

    const { video_url } = body
    if (!video_url?.trim()) {
      return NextResponse.json({ error: 'URL video wajib diisi.', code: 'validation_error' }, { status: 400 })
    }

    const { valid, platform } = sanitizeUrl(video_url.trim())
    if (!valid || !platform) {
      return NextResponse.json({ error: 'URL harus dari TikTok, YouTube, atau Instagram (https).', code: 'invalid_url' }, { status: 400 })
    }

    // Check for duplicate URL
    const { data: existing } = await supabase
      .from('partner_submissions')
      .select('id')
      .eq('user_id', user.id)
      .eq('video_url', video_url.trim())
      .limit(1)

    if (existing && existing.length > 0) {
      return NextResponse.json({ error: 'Video ini sudah pernah disubmit.', code: 'duplicate' }, { status: 409 })
    }

    // Auto-check via oEmbed
    const views = await fetchViewsViaOEmbed(video_url.trim(), platform)
    const autoCheckFailed = views === null
    const meetsThreshold = views !== null && views >= VIEW_THRESHOLD

    const status = autoCheckFailed
      ? 'below_threshold'
      : meetsThreshold
      ? 'pending_review'
      : 'pending_review' // For MVP, send all valid videos to admin review

    const { data: submission, error: insertError } = await supabase
      .from('partner_submissions')
      .insert({
        user_id: user.id,
        video_url: video_url.trim(),
        platform,
        views_at_submission: views ?? 0,
        auto_check_failed: autoCheckFailed,
        status,
      })
      .select('id, status')
      .single()

    if (insertError || !submission) {
      return NextResponse.json({ error: 'Gagal menyimpan submission.', code: 'db_error' }, { status: 500 })
    }

    // Send confirmation email — fire-and-forget
    if (user.email) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()
      void sendPartnerSubmittedEmail({
        to: user.email,
        name: profile?.full_name ?? user.email.split('@')[0],
        videoUrl: video_url.trim(),
        platform,
      })
    }

    return NextResponse.json({
      data: {
        status: submission.status,
        current_views: views,
      },
    })
  } catch (err) {
    console.error('[partner/submit]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan.', code: 'internal_error' }, { status: 500 })
  }
}
