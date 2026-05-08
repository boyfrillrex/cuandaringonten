import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import GenerateForm from '@/components/dashboard/GenerateForm'

export const metadata: Metadata = { title: 'Buat CCGD' }

export default async function GeneratePage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('quota_generate_remaining, payment_status, plan')
    .eq('user_id', user.id)
    .single()

  const hasQuota = sub?.quota_generate_remaining !== 0
  const isActive = sub?.payment_status === 'active' || sub?.plan === 'coba_dulu'
  const canGenerate = hasQuota && isActive

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold text-white tracking-tightish">Buat CCGD</h1>
        <p className="mt-1 text-[14.5px] text-mute">
          Isi profil konten kamu. AI akan generate dokumen panduan lengkap dalam ~45 detik.
        </p>
      </div>

      {!isActive && (
        <div className="rounded-xl bg-orange/10 ring-1 ring-orange/30 px-5 py-4">
          <p className="text-[14px] text-orange font-medium">Paket tidak aktif</p>
          <p className="mt-1 text-[13px] text-mute">
            Kamu perlu paket aktif untuk generate CCGD.{' '}
            <a href="/pricing" className="text-orange hover:text-orange-hov underline underline-offset-2 transition-colors">Pilih paket →</a>
          </p>
        </div>
      )}

      {isActive && !hasQuota && (
        <div className="rounded-xl bg-red-500/10 ring-1 ring-red-500/30 px-5 py-4">
          <p className="text-[14px] text-red-400 font-medium">Kuota habis</p>
          <p className="mt-1 text-[13px] text-mute">
            Kuota generate CCGD kamu sudah habis.{' '}
            <a href="/pricing" className="text-blue-soft hover:text-blue underline underline-offset-2 transition-colors">Upgrade paket →</a>
          </p>
        </div>
      )}

      <GenerateForm canGenerate={canGenerate} quotaRemaining={sub?.quota_generate_remaining ?? 0} />
    </div>
  )
}
