import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/ratelimit'
import { sanitizePromptInput, isValidUUID } from '@/lib/sanitize'
import type { StoryboardRequest } from '@/types/api'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function buildStoryboardPrompt(scriptMarkdown: string, videoTopic: string): string {
  return `Kamu adalah sutradara video konten Indonesia. Berdasarkan script berikut, buat storyboard visual yang detail dan praktis untuk creator.

**Script:**
${scriptMarkdown.slice(0, 3000)}

Buat storyboard dalam format Markdown. Untuk setiap bagian utama script, deskripsikan visual secara spesifik.

# Storyboard: ${videoTopic}

## Panduan Umum
- **Rasio:** [9:16 portrait / 16:9 landscape / 1:1 square] sesuai platform
- **Warna dominan:** [Palette yang direkomendasikan]
- **Musik/Sound:** [Rekomendasi genre atau referensi lagu]

---

## Scene 1 — Hook
**Durasi:** [timestamp]
**Shot:** [Close-up / Medium shot / Wide / POV / Talking head]
**Visual:** [Deskripsi detail frame]
**Audio:** [BGM, SFX, atau silent]
**Teks overlay:** [Teks di layar jika ada, beserta posisi]
**Props/Setting:** [Lokasi dan benda yang dibutuhkan]
**Catatan:** [Tips delivery atau teknis]

---

[Ulangi format Scene di atas untuk setiap bagian: Konteks, Konten Utama, Climax, CTA]

---

## Checklist Produksi
- [ ] [Item persiapan 1]
- [ ] [Item persiapan 2]
- [ ] [Item persiapan 3]
- [ ] [Item post-production]

## Editing Notes
[Rekomendasi edit: cut tempo, transisi, efek, musik, caption style]`
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    // Rate limit: 20 per hour (storyboard doesn't consume quota)
    const ip = getClientIp(request)
    if (!checkRateLimit(`storyboard:${user.id}:${ip}`, 20, 60 * 60 * 1000)) {
      return NextResponse.json({ error: 'Terlalu banyak request.', code: 'rate_limited' }, { status: 429 })
    }

    let body: StoryboardRequest
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 })
    }

    const { video_topic, script_id, content_markdown } = body
    if (!video_topic) {
      return NextResponse.json({ error: 'video_topic wajib diisi.', code: 'validation_error' }, { status: 400 })
    }

    let scriptContent = content_markdown ?? ''

    // If script_id provided, validate UUID before DB query
    if (script_id && !isValidUUID(script_id)) {
      return NextResponse.json({ error: 'script_id tidak valid.', code: 'validation_error' }, { status: 400 })
    }

    // If script_id provided, fetch from DB and verify ownership
    if (script_id && !scriptContent) {
      const { data: script } = await supabase
        .from('scripts')
        .select('content_markdown')
        .eq('id', script_id)
        .eq('user_id', user.id)
        .single()
      if (script) scriptContent = script.content_markdown
    }

    if (!scriptContent) {
      return NextResponse.json({ error: 'Script tidak ditemukan.', code: 'not_found' }, { status: 404 })
    }

    const sanitizedTopic = sanitizePromptInput(video_topic, 200)

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{ role: 'user', content: buildStoryboardPrompt(scriptContent, sanitizedTopic) }],
    })

    const contentBlock = message.content[0]
    if (contentBlock.type !== 'text') {
      return NextResponse.json({ error: 'Generate storyboard gagal.', code: 'generation_failed' }, { status: 500 })
    }

    return NextResponse.json({ data: { storyboard_markdown: contentBlock.text } })
  } catch (err) {
    console.error('[storyboard]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan.', code: 'internal_error' }, { status: 500 })
  }
}
