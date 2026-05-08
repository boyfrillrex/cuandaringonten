import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/ratelimit'
import { isValidUUID } from '@/lib/sanitize'
import type { AttachScriptRequest } from '@/types/api'

export async function PATCH(request: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    // Rate limit: 30 per hour
    const ip = getClientIp(request)
    if (!checkRateLimit(`attach:${user.id}:${ip}`, 30, 60 * 60 * 1000)) {
      return NextResponse.json({ error: 'Terlalu banyak request.', code: 'rate_limited' }, { status: 429 })
    }

    let body: AttachScriptRequest
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 })
    }

    const { script_id, ccgd_id } = body
    if (!script_id || !ccgd_id) {
      return NextResponse.json({ error: 'script_id dan ccgd_id wajib diisi.', code: 'validation_error' }, { status: 400 })
    }

    // Validate UUID format to prevent injection via ID fields
    if (!isValidUUID(script_id) || !isValidUUID(ccgd_id)) {
      return NextResponse.json({ error: 'ID tidak valid.', code: 'validation_error' }, { status: 400 })
    }

    // Verify ccgd belongs to user
    const { data: ccgd } = await supabase
      .from('ccgds')
      .select('id')
      .eq('id', ccgd_id)
      .eq('user_id', user.id)
      .single()

    if (!ccgd) {
      return NextResponse.json({ error: 'CCGD tidak ditemukan.', code: 'not_found' }, { status: 404 })
    }

    // Update script's ccgd_id (RLS ensures user owns the script)
    const { error } = await supabase
      .from('scripts')
      .update({ ccgd_id })
      .eq('id', script_id)
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ error: 'Gagal menautkan script.', code: 'db_error' }, { status: 500 })
    }

    return NextResponse.json({ data: { success: true } })
  } catch (err) {
    console.error('[attach/script]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan.', code: 'internal_error' }, { status: 500 })
  }
}
