import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerClient, createServiceClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/ratelimit'
import { sanitizePromptInput } from '@/lib/sanitize'
import { sendCCGDGeneratedEmail } from '@/lib/email'
import type { GenerateCCGDRequest } from '@/types/api'
import type { CCGDInputProfile } from '@/types/database'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function buildCCGDPrompt(profile: CCGDInputProfile): string {
  const platforms = profile.target_platform.join(', ')
  return `Kamu adalah konsultan konten creator terbaik di Indonesia. Buat CCGD (Content Creator Guideline Document) yang lengkap, spesifik, dan actionable berdasarkan profil berikut:

**Profil Creator:**
- Kategori minat: ${profile.interest_category}
- Sub-niche / topik spesifik: ${profile.sub_interest}
- Platform target: ${platforms}
- Waktu tersedia: ${profile.time_available} per hari
- Tujuan monetisasi: ${profile.monetization_goal}
- Gaya konten yang disukai: ${profile.content_style_preference}
- Level pengalaman: ${profile.experience_level}

Buat CCGD dengan 7 bagian berikut. Gunakan format Markdown yang rapi dengan heading, bullet points, dan sub-section. Jadikan setiap bagian sangat spesifik untuk profil di atas — jangan generik.

# [Judul Channel yang Menarik] — CCGD

## 1. Niche Blueprint
Analisis niche yang paling underserved di Indonesia untuk topik ini. Sertakan:
- 3 sudut pandang unik (unique angle) yang belum banyak dieksploitasi
- Benchmark 3 kompetitor terdekat dan gap yang bisa diisi
- Posisi diferensiasi yang jelas

## 2. Channel Identity
- 3 opsi nama channel (dengan reasoning masing-masing)
- Bio siap pakai (maks 150 karakter untuk setiap platform)
- Tone of voice yang spesifik (3-5 kata sifat + contoh kalimat)
- Persona audience target (demografi, psikografi, pain point)

## 3. 30-Day Action Plan
Roadmap minggu per minggu:
- Minggu 1: Setup dan fondasi
- Minggu 2: Konten pertama
- Minggu 3: Optimasi dan distribusi
- Minggu 4: Analisis dan iterasi
Sertakan checklist spesifik untuk setiap minggu.

## 4. Tools Stack
Tabel lengkap tools yang dibutuhkan untuk platform ${platforms}:
| Tool | Fungsi | Harga | Alternatif Gratis |
Fokus pada tools yang tersedia dan terjangkau di Indonesia.

## 5. Content Pillar Strategy
- 4-5 content pillar utama dengan penjelasan
- Rasio konten (misal: 60% edukasi, 30% hiburan, 10% promosi)
- 10 ide konten konkret untuk bulan pertama
- Formula hook yang terbukti untuk ${platforms}

## 6. Audience Growth Strategy
Strategi tumbuh organik yang spesifik untuk ${platforms}:
- 3 taktik posting dan engagement
- Strategi kolaborasi dengan creator lain
- Cara memanfaatkan algoritma ${platforms} pada 2025
- Target milestone: 1 bulan, 3 bulan, 6 bulan

## 7. Monetization Roadmap
Roadmap monetisasi bertahap untuk tujuan "${profile.monetization_goal}":
- Fase 1 (0-1000 subscriber/follower): langkah awal
- Fase 2 (1000-10.000): scaling
- Fase 3 (10.000+): optimasi pendapatan
- Proyeksi pendapatan realistis untuk Indonesia

---
*Dibuat dengan cuandaringonten · AI untuk creator Indonesia*`
}

function extractTitle(markdown: string, profile: CCGDInputProfile): string {
  const h1Match = markdown.match(/^#\s+(.+?)(?:\s*—.*)?$/m)
  if (h1Match) return h1Match[1].trim().slice(0, 120)
  return `CCGD — ${profile.interest_category} · ${profile.sub_interest}`.slice(0, 120)
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    // Rate limit: 5 per hour per user
    const ip = getClientIp(request)
    if (!checkRateLimit(`ccgd-generate:${user.id}:${ip}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json({ error: 'Terlalu banyak request. Coba lagi dalam 1 jam.', code: 'rate_limited' }, { status: 429 })
    }

    // Check quota
    const { data: sub, error: subError } = await supabase
      .from('subscriptions')
      .select('quota_generate_remaining, payment_status, plan')
      .eq('user_id', user.id)
      .single()

    if (subError || !sub) {
      return NextResponse.json({ error: 'Langganan tidak ditemukan.', code: 'no_subscription' }, { status: 403 })
    }

    if (sub.quota_generate_remaining === 0) {
      return NextResponse.json({ error: 'Kuota generate kamu sudah habis.', code: 'quota_exhausted' }, { status: 403 })
    }

    if (sub.payment_status !== 'active' && sub.plan !== 'coba_dulu') {
      return NextResponse.json({ error: 'Paket tidak aktif. Silakan pilih paket terlebih dahulu.', code: 'inactive_plan' }, { status: 403 })
    }

    // Parse and validate body
    let body: GenerateCCGDRequest
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 })
    }

    const { form_data } = body
    if (!form_data?.interest_category || !form_data?.sub_interest || !form_data?.target_platform?.length) {
      return NextResponse.json({ error: 'Data form tidak lengkap.', code: 'validation_error' }, { status: 400 })
    }

    // Sanitize
    const profile: CCGDInputProfile = {
      interest_category: sanitizePromptInput(form_data.interest_category, 100),
      sub_interest: sanitizePromptInput(form_data.sub_interest, 200),
      target_platform: form_data.target_platform.slice(0, 4).map((p: string) => sanitizePromptInput(p, 50)),
      time_available: sanitizePromptInput(form_data.time_available, 50),
      monetization_goal: sanitizePromptInput(form_data.monetization_goal, 100),
      content_style_preference: sanitizePromptInput(form_data.content_style_preference, 100),
      experience_level: sanitizePromptInput(form_data.experience_level, 100),
    }

    // Call Claude
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{ role: 'user', content: buildCCGDPrompt(profile) }],
    })

    const contentBlock = message.content[0]
    if (contentBlock.type !== 'text') {
      return NextResponse.json({ error: 'Generate gagal. Coba lagi.', code: 'generation_failed' }, { status: 500 })
    }

    const contentMarkdown = contentBlock.text
    const title = extractTitle(contentMarkdown, profile)

    // Save to DB
    const { data: ccgd, error: insertError } = await supabase
      .from('ccgds')
      .insert({
        user_id: user.id,
        title,
        input_profile: profile,
        content_markdown: contentMarkdown,
        content_structured: null,
        is_archived: false,
      })
      .select('id')
      .single()

    if (insertError || !ccgd) {
      return NextResponse.json({ error: 'Gagal menyimpan CCGD.', code: 'db_error' }, { status: 500 })
    }

    // Decrement quota via service client (subscriptions has no user UPDATE policy)
    if (sub.quota_generate_remaining !== -1) {
      const svc = await createServiceClient()
      await svc
        .from('subscriptions')
        .update({ quota_generate_remaining: Math.max(0, sub.quota_generate_remaining - 1) })
        .eq('user_id', user.id)
    }

    // Send email notification — fire-and-forget
    if (user.email) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()
      void sendCCGDGeneratedEmail({
        to: user.email,
        name: profile?.full_name ?? user.email.split('@')[0],
        ccgdTitle: title,
        ccgdId: ccgd.id,
      })
    }

    return NextResponse.json({
      data: {
        ccgd_id: ccgd.id,
        content_markdown: contentMarkdown,
        title,
      },
    })
  } catch (err) {
    console.error('[generate/ccgd]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan. Coba lagi.', code: 'internal_error' }, { status: 500 })
  }
}
