import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { formatDate, getPlanDisplayName } from '@/lib/utils'
import type { Profile, Subscription } from '@/types/database'
import ProfileActions from '@/components/dashboard/ProfileActions'

export const metadata: Metadata = { title: 'Profil' }

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-panel/80 ring-1 ring-white/[0.06] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-white/[0.06]">
        <h2 className="text-[13px] font-semibold text-slate-300 uppercase tracking-wide">{title}</h2>
      </div>
      <div className="divide-y divide-white/[0.04]">{children}</div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <span className="text-[13.5px] text-faint shrink-0">{label}</span>
      <span className="text-[13.5px] text-slate-200 text-right">{children}</span>
    </div>
  )
}

export default async function ProfilePage() {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [profileRes, subscriptionRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('subscriptions').select('*').eq('user_id', user.id).single(),
  ])

  const profile = profileRes.data as Profile | null
  const sub = subscriptionRes.data as Subscription | null

  const planLabel = getPlanDisplayName(sub?.plan ?? null)
  const isActive = sub?.payment_status === 'active'
  const isUnlimited = sub?.plan === 'pro'

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold text-white tracking-tightish">Profil</h1>
        <p className="mt-1 text-[14.5px] text-mute">Kelola akun dan langganan kamu.</p>
      </div>

      {/* Akun */}
      <Section title="Akun">
        <Row label="Nama">
          {profile?.full_name ?? '—'}
        </Row>
        <Row label="Email">
          {user.email}
        </Row>
        <Row label="Bergabung sejak">
          {formatDate(user.created_at)}
        </Row>
        <Row label="Referral Code">
          <span className="font-mono text-[13px] bg-white/[0.05] px-2 py-0.5 rounded ring-1 ring-white/[0.08]">
            {profile?.referral_code ?? '—'}
          </span>
        </Row>
      </Section>

      {/* Paket */}
      <Section title="Paket">
        <Row label="Paket aktif">
          <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-md ring-1 ${
            sub?.plan === 'pro'
              ? 'bg-orange/10 text-orange ring-orange/30'
              : sub?.plan
              ? 'bg-blue/10 text-blue-soft ring-blue/25'
              : 'bg-white/[0.04] text-faint ring-white/[0.08]'
          }`}>
            {sub?.plan && <span className="w-1.5 h-1.5 rounded-full bg-current"></span>}
            {planLabel}
          </span>
        </Row>
        <Row label="Status">
          <span className={`text-[13px] font-medium ${isActive ? 'text-emerald-300' : 'text-faint'}`}>
            {isActive ? 'Aktif' : sub?.payment_status === 'expired' ? 'Kadaluarsa' : sub?.payment_status === 'pending' ? 'Menunggu Pembayaran' : 'Tidak Aktif'}
          </span>
        </Row>
        {sub?.period_end && sub.plan !== 'coba_dulu' && (
          <Row label="Berlaku hingga">
            {formatDate(sub.period_end)}
          </Row>
        )}
        <div className="px-5 py-4">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-blue-soft hover:text-blue transition-colors"
          >
            {sub?.payment_status === 'active' ? 'Upgrade paket' : 'Pilih paket'}
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5"/></svg>
          </Link>
        </div>
      </Section>

      {/* Kuota */}
      {sub && (
        <Section title="Kuota tersisa">
          <Row label="Generate CCGD">
            <span className={`font-mono font-semibold ${sub.quota_generate_remaining === 0 ? 'text-red-400' : sub.quota_generate_remaining === -1 ? 'text-blue-soft' : 'text-white'}`}>
              {isUnlimited || sub.quota_generate_remaining === -1 ? '∞ (Unlimited)' : sub.quota_generate_remaining}
            </span>
          </Row>
          <Row label="Script Generator">
            <span className={`font-mono font-semibold ${sub.quota_script_remaining === 0 ? 'text-red-400' : sub.quota_script_remaining === -1 ? 'text-blue-soft' : 'text-white'}`}>
              {isUnlimited || sub.quota_script_remaining === -1 ? '∞ (Unlimited)' : sub.quota_script_remaining}
            </span>
          </Row>
          <Row label="Revisi Chat">
            <span className={`font-mono font-semibold ${sub.quota_revise_remaining === 0 ? 'text-red-400' : sub.quota_revise_remaining === -1 ? 'text-blue-soft' : 'text-white'}`}>
              {isUnlimited || sub.quota_revise_remaining === -1 ? '∞ (Unlimited)' : sub.quota_revise_remaining}
            </span>
          </Row>
          {sub.addon_script_remaining > 0 && (
            <Row label="Script Pack (add-on)">
              <span className="font-mono font-semibold text-orange">{sub.addon_script_remaining}</span>
            </Row>
          )}
        </Section>
      )}

      {/* Credit */}
      <Section title="Credit Saldo">
        <Row label="Saldo credit">
          <span className="font-mono font-semibold text-emerald-300">
            Rp {(profile?.credit_balance ?? 0).toLocaleString('id-ID')}
          </span>
        </Row>
        <div className="px-5 py-3.5">
          <p className="text-[12.5px] text-faint leading-[1.6]">
            Credit diperoleh dari program Partner. Dapat digunakan untuk pembelian paket.{' '}
            <Link href="/partner" className="text-blue-soft hover:text-blue transition-colors">Pelajari Partner Program →</Link>
          </p>
        </div>
      </Section>

      {/* Actions */}
      <ProfileActions />
    </div>
  )
}
