import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerClient, createServiceClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/ratelimit'
import { sanitizePromptInput } from '@/lib/sanitize'
import type { GenerateScriptRequest } from '@/types/api'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function buildScriptPrompt(data: GenerateScriptRequest): string {
  const isShortForm = data.duration_target.includes('detik') || data.duration_target.includes('60')
  const isLongForm = data.duration_target.includes('menit') && !data.duration_target.startsWith('3')

  return `Kamu adalah scriptwriter profesional untuk content creator Indonesia. Buat script video yang siap produksi berdasarkan data berikut:

**Detail Video:**
- Niche: ${data.niche}
- Topik video: ${data.video_topic}
- Platform: ${data.target_platform}
- Gaya konten: ${data.content_style}
- Durasi target: ${data.duration_target}

Buat script dengan format Markdown berikut. WAJIB gunakan format timestamp yang konsisten. Script harus menggunakan Bahasa Indonesia yang natural dan conversational, seperti cara orang Jakarta ngobrol — bukan formal, bukan lebay.

# Script: ${data.video_topic}

**Platform:** ${data.target_platform} | **Durasi:** ${data.duration_target} | **Gaya:** ${data.content_style}

---

## [HOOK ${isShortForm ? '0:00–0:03' : '0:00–0:05'}]
*Tujuan: Buat penonton berhenti scroll dalam 3 detik pertama*

[Tulis teks yang diucapkan creator — langsung, tidak ada basa-basi, provokatif atau mengejutkan]

**Catatan produksi:** [Tips visual/delivery untuk bagian ini]

---

## [KONTEKS ${isShortForm ? '0:03–0:10' : '0:05–0:20'}]
*Tujuan: Kenalkan diri/topik, bangun kredibilitas cepat*

[Dialog/narasi creator]

**Catatan produksi:** [Tips visual/delivery]

---

## [KONTEN UTAMA ${isShortForm ? '0:10–0:25' : '0:20–' + (isLongForm ? '8:00' : '1:30')}]
*Tujuan: Deliver value utama yang dijanjikan hook*

${isLongForm ? `### Poin 1 — [Judul]
[Dialog]

### Poin 2 — [Judul]
[Dialog]

### Poin 3 — [Judul]
[Dialog]` : `[Dialog utama — deliver nilai/punchline utama]`}

**Catatan produksi:** [Tips visual/delivery, B-roll suggestions]

---

## [CLIMAX / REVEAL ${isShortForm ? '0:25–0:40' : isLongForm ? '8:00–9:30' : '1:30–2:00'}]
*Tujuan: Momen paling memorable — kejutan, stat, insight, atau punchline*

[Dialog climax]

**Catatan produksi:** [Tips untuk momen ini — pause, zoom, sound effect, dll]

---

## [CTA / OUTRO ${isShortForm ? '0:40–0:55' : isLongForm ? '9:30–10:00' : '2:00–2:15'}]
*Tujuan: Dorong satu aksi konkret dari penonton*

[Dialog CTA — spesifik satu aksi, bukan banyak]

**Catatan produksi:** [Tips delivery CTA]

---

## Catatan Tambahan

**Hook alternatif (jika hook utama tidak work):**
- [Opsi 2]
- [Opsi 3]

**Kata kunci untuk caption/hashtag:**
[5-8 kata kunci relevan untuk ${data.target_platform}]

**Thumbnail suggestion:**
[Deskripsi visual thumbnail yang klik-menarik]`
}



export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    // Rate limit: 10 per hour
    const ip = getClientIp(request)
    if (!checkRateLimit(`script-generate:${user.id}:${ip}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json({ error: 'Terlalu banyak request. Coba lagi dalam 1 jam.', code: 'rate_limited' }, { status: 429 })
    }

    // Check quota
    const { data: sub, error: subError } = await supabase
      .from('subscriptions')
      .select('quota_script_remaining, addon_script_remaining, payment_status, plan')
      .eq('user_id', user.id)
      .single()

    if (subError || !sub) {
      return NextResponse.json({ error: 'Langganan tidak ditemukan.', code: 'no_subscription' }, { status: 403 })
    }

    const hasBaseQuota = sub.quota_script_remaining !== 0
    const hasAddonQuota = sub.addon_script_remaining > 0
    if (!hasBaseQuota && !hasAddonQuota) {
      return NextResponse.json({ error: 'Kuota script kamu sudah habis.', code: 'quota_exhausted' }, { status: 403 })
    }

    if (sub.payment_status !== 'active' && sub.plan !== 'coba_dulu') {
      return NextResponse.json({ error: 'Paket tidak aktif.', code: 'inactive_plan' }, { status: 403 })
    }

    let body: GenerateScriptRequest
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 })
    }

    const { niche, video_topic, target_platform, content_style, duration_target } = body
    if (!niche || !video_topic || !target_platform || !content_style || !duration_target) {
      return NextResponse.json({ error: 'Data form tidak lengkap.', code: 'validation_error' }, { status: 400 })
    }

    const sanitized: GenerateScriptRequest = {
      niche: sanitizePromptInput(niche, 100),
      video_topic: sanitizePromptInput(video_topic, 200),
      target_platform: sanitizePromptInput(target_platform, 50),
      content_style: sanitizePromptInput(content_style, 100),
      duration_target: sanitizePromptInput(duration_target, 50),
    }

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{ role: 'user', content: buildScriptPrompt(sanitized) }],
    })

    const contentBlock = message.content[0]
    if (contentBlock.type !== 'text') {
      return NextResponse.json({ error: 'Generate gagal. Coba lagi.', code: 'generation_failed' }, { status: 500 })
    }

    const contentMarkdown = contentBlock.text

    const { data: script, error: insertError } = await supabase
      .from('scripts')
      .insert({
        user_id: user.id,
        ccgd_id: null,
        niche: sanitized.niche,
        video_topic: sanitized.video_topic,
        target_platform: sanitized.target_platform,
        content_style: sanitized.content_style,
        duration_target: sanitized.duration_target,
        content_markdown: contentMarkdown,
      })
      .select('id')
      .single()

    if (insertError || !script) {
      return NextResponse.json({ error: 'Gagal menyimpan script.', code: 'db_error' }, { status: 500 })
    }

    // Decrement quota via service client (subscriptions has no user UPDATE policy)
    const svc = await createServiceClient()
    if (sub.quota_script_remaining !== 0 && sub.quota_script_remaining !== -1) {
      await svc
        .from('subscriptions')
        .update({ quota_script_remaining: Math.max(0, sub.quota_script_remaining - 1) })
        .eq('user_id', user.id)
    } else if (hasAddonQuota) {
      await svc
        .from('subscriptions')
        .update({ addon_script_remaining: Math.max(0, sub.addon_script_remaining - 1) })
        .eq('user_id', user.id)
    }

    return NextResponse.json({ data: { script_id: script.id, content_markdown: contentMarkdown } })
  } catch (err) {
    console.error('[generate/script]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan. Coba lagi.', code: 'internal_error' }, { status: 500 })
  }
}

