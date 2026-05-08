import { NextResponse } from 'next/server'
import { createServerClient, createServiceClient } from '@/lib/supabase/server'
import { isValidUUID } from '@/lib/sanitize'
import type { ApplyRevisionRequest } from '@/types/api'

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

    let body: ApplyRevisionRequest
    try { body = await request.json() }
    catch { return NextResponse.json({ error: 'Request tidak valid.', code: 'bad_request' }, { status: 400 }) }

    const { revision_id, ccgd_id } = body
    if (!revision_id || !ccgd_id) {
      return NextResponse.json({ error: 'revision_id dan ccgd_id wajib diisi.', code: 'validation_error' }, { status: 400 })
    }

    if (!isValidUUID(revision_id) || !isValidUUID(ccgd_id)) {
      return NextResponse.json({ error: 'ID tidak valid.', code: 'validation_error' }, { status: 400 })
    }

    // Fetch revision — verify ownership via anon client (SELECT policy exists)
    const { data: revision } = await supabase
      .from('revisions')
      .select('ai_response, is_applied')
      .eq('id', revision_id)
      .eq('ccgd_id', ccgd_id)
      .eq('user_id', user.id)
      .single()

    if (!revision) return NextResponse.json({ error: 'Revisi tidak ditemukan.', code: 'not_found' }, { status: 404 })
    if (revision.is_applied) return NextResponse.json({ error: 'Revisi sudah diterapkan.', code: 'already_applied' }, { status: 409 })

    // Extract new CCGD content — look for first markdown heading after confirmation sentence
    const aiResponse = revision.ai_response
    const headingIdx = aiResponse.indexOf('\n# ')
    const newContent = headingIdx !== -1 ? aiResponse.slice(headingIdx + 1) : aiResponse

    // ccgds UPDATE uses anon client (user UPDATE policy exists)
    // revisions UPDATE needs service client (no user UPDATE policy)
    const svc = await createServiceClient()

    const [ccgdUpdate] = await Promise.all([
      supabase
        .from('ccgds')
        .update({ content_markdown: newContent })
        .eq('id', ccgd_id)
        .eq('user_id', user.id),
      svc
        .from('revisions')
        .update({ is_applied: true })
        .eq('id', revision_id),
    ])

    if (ccgdUpdate.error) {
      return NextResponse.json({ error: 'Gagal menerapkan revisi.', code: 'db_error' }, { status: 500 })
    }

    return NextResponse.json({ data: { success: true, new_content: newContent } })
  } catch (err) {
    console.error('[ccgd/revise/apply]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan.', code: 'internal_error' }, { status: 500 })
  }
}
