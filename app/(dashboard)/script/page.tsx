import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import ScriptForm from '@/components/dashboard/ScriptForm'
import type { CCGD } from '@/types/database'

export const metadata: Metadata = { title: 'Script Generator' }

export default async function ScriptPage({
  searchParams,
}: {
  searchParams: { ccgd?: string }
}) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [subRes, ccgdsRes] = await Promise.all([
    supabase
      .from('subscriptions')
      .select('quota_script_remaining, addon_script_remaining, payment_status, plan')
      .eq('user_id', user.id)
      .single(),
    supabase
      .from('ccgds')
      .select('id, title, input_profile')
      .eq('user_id', user.id)
      .eq('is_archived', false)
      .order('created_at', { ascending: false })
      .limit(20),
  ])

  const sub = subRes.data
  const ccgds = (ccgdsRes.data ?? []) as CCGD[]

  const hasBaseQuota = sub?.quota_script_remaining !== 0
  const hasAddonQuota = (sub?.addon_script_remaining ?? 0) > 0
  const isActive = sub?.payment_status === 'active' || sub?.plan === 'coba_dulu'
  const canGenerate = isActive && (hasBaseQuota || hasAddonQuota)

  const totalRemaining =
    sub?.quota_script_remaining === -1
      ? -1
      : (sub?.quota_script_remaining ?? 0) + (sub?.addon_script_remaining ?? 0)

  // Pre-fill niche from linked CCGD if ?ccgd= param given
  const linkedCcgd = searchParams.ccgd
    ? ccgds.find((c) => c.id === searchParams.ccgd) ?? null
    : null

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold text-white tracking-tightish">Script Generator</h1>
        <p className="mt-1 text-[14.5px] text-mute">
          Buat script video siap produksi. AI akan generate hook, narasi, dan CTA yang dioptimasi untuk platform pilihanmu.
        </p>
      </div>

      {!isActive && (
        <div className="rounded-xl bg-orange/10 ring-1 ring-orange/30 px-5 py-4">
          <p className="text-[14px] text-orange font-medium">Paket tidak aktif</p>
          <p className="mt-1 text-[13px] text-mute">
            Kamu perlu paket aktif untuk generate script.{' '}
            <a href="/pricing" className="text-orange hover:text-orange-hov underline underline-offset-2 transition-colors">Pilih paket →</a>
          </p>
        </div>
      )}

      {isActive && !hasBaseQuota && !hasAddonQuota && (
        <div className="rounded-xl bg-red-500/10 ring-1 ring-red-500/30 px-5 py-4">
          <p className="text-[14px] text-red-400 font-medium">Kuota script habis</p>
          <p className="mt-1 text-[13px] text-mute">
            Tambah Script Pack (add-on) atau upgrade paket.{' '}
            <a href="/pricing" className="text-blue-soft hover:text-blue underline underline-offset-2 transition-colors">Lihat opsi →</a>
          </p>
        </div>
      )}

      <ScriptForm
        canGenerate={canGenerate}
        quotaRemaining={totalRemaining}
        ccgds={ccgds}
        linkedCcgdId={linkedCcgd?.id ?? null}
        linkedCcgdNiche={linkedCcgd?.input_profile?.interest_category ?? null}
      />
    </div>
  )
}
