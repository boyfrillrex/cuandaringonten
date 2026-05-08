import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import type { CCGD, Script, Subscription } from '@/types/database'

export const metadata: Metadata = { title: 'Dashboard' }

function QuotaCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  const isUnlimited = value === -1
  const isEmpty = value === 0

  return (
    <div className="rounded-xl bg-panel/80 ring-1 ring-white/[0.06] p-4 flex items-center gap-4">
      <div className="w-10 h-10 grid place-items-center rounded-lg bg-blue/10 ring-1 ring-blue/20 text-blue-soft shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11.5px] text-faint font-mono uppercase tracking-wide">{label}</p>
        <p className={`text-[22px] font-bold font-mono leading-none mt-1 ${isUnlimited ? 'text-blue-soft' : isEmpty ? 'text-red-400' : 'text-white'}`}>
          {isUnlimited ? '∞' : value}
        </p>
      </div>
    </div>
  )
}

function CCGDCard({ ccgd }: { ccgd: CCGD }) {
  const platforms = ccgd.input_profile?.target_platform?.join(', ') ?? '—'
  return (
    <Link href={`/ccgd/${ccgd.id}`} className="group flex items-start gap-3 px-4 py-3.5 rounded-xl hover:bg-white/[0.03] transition-colors border border-white/[0.04]">
      <div className="w-8 h-8 grid place-items-center rounded-md bg-blue/10 ring-1 ring-blue/20 shrink-0 mt-0.5">
        <svg viewBox="0 0 16 16" className="w-4 h-4 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h12M2 6h8M2 9h10M2 12h6"/></svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium text-slate-200 truncate group-hover:text-white transition-colors">{ccgd.title}</p>
        <p className="mt-0.5 text-[12px] text-faint truncate">{platforms} · {formatDate(ccgd.created_at)}</p>
      </div>
      <svg viewBox="0 0 16 16" className="w-4 h-4 text-faint group-hover:text-slate-400 transition-colors mt-1 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5"/></svg>
    </Link>
  )
}

function ScriptCard({ script }: { script: Script }) {
  return (
    <Link href={`/history`} className="group flex items-start gap-3 px-4 py-3.5 rounded-xl hover:bg-white/[0.03] transition-colors border border-white/[0.04]">
      <div className="w-8 h-8 grid place-items-center rounded-md bg-orange/10 ring-1 ring-orange/20 shrink-0 mt-0.5">
        <svg viewBox="0 0 16 16" className="w-4 h-4 text-orange" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2h8l3 3v9a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z"/><path d="M11 2v4h4"/></svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium text-slate-200 truncate group-hover:text-white transition-colors">{script.video_topic}</p>
        <p className="mt-0.5 text-[12px] text-faint truncate">{script.target_platform} · {formatDate(script.created_at)}</p>
      </div>
      <svg viewBox="0 0 16 16" className="w-4 h-4 text-faint group-hover:text-slate-400 transition-colors mt-1 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5"/></svg>
    </Link>
  )
}

export default async function DashboardPage() {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [profileRes, subscriptionRes, ccgdsRes, scriptsRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('subscriptions').select('*').eq('user_id', user.id).single(),
    supabase.from('ccgds').select('*').eq('user_id', user.id).eq('is_archived', false).order('created_at', { ascending: false }).limit(5),
    supabase.from('scripts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
  ])

  const profile = profileRes.data
  const subscription = subscriptionRes.data as Subscription | null
  const ccgds = (ccgdsRes.data ?? []) as CCGD[]
  const scripts = (scriptsRes.data ?? []) as Script[]

  const firstName = profile?.full_name?.split(' ')[0] ?? user.email?.split('@')[0] ?? 'Creator'
  const planLabel =
    subscription?.plan === 'coba_dulu' ? 'Coba Dulu' :
    subscription?.plan === 'creator' ? 'Creator' :
    subscription?.plan === 'pro' ? 'Pro' : null

  const hasActivePlan = subscription?.payment_status === 'active' || subscription?.plan === 'coba_dulu'

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold text-white tracking-tightish">
          Halo, {firstName} 👋
        </h1>
        <p className="mt-1 text-[14.5px] text-mute">
          {hasActivePlan
            ? 'Lanjutkan dari mana kamu berhenti.'
            : 'Pilih paket untuk mulai generate CCGD pertamamu.'}
        </p>
      </div>

      {/* Plan + Credit strip */}
      {(planLabel || profile?.credit_balance != null) && (
        <div className="flex flex-wrap gap-3">
          {planLabel && (
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold ring-1 ${
              subscription?.plan === 'pro'
                ? 'bg-orange/10 text-orange ring-orange/30'
                : 'bg-blue/10 text-blue-soft ring-blue/25'
            }`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
              {planLabel}
            </div>
          )}
          {profile?.credit_balance != null && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold bg-emerald-500/[0.08] text-emerald-300 ring-1 ring-emerald-500/25">
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="7"/><path d="M8 4v8M5.5 6h4a1 1 0 010 2h-3a1 1 0 000 2h4"/></svg>
              Rp {profile.credit_balance.toLocaleString('id-ID')} credit
            </div>
          )}
        </div>
      )}

      {/* Quota cards */}
      {subscription && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <QuotaCard
            label="Generate CCGD"
            value={subscription.quota_generate_remaining}
            icon={<svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v14M1 8h14"/></svg>}
          />
          <QuotaCard
            label="Script"
            value={subscription.quota_script_remaining}
            icon={<svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h12M2 6h8M2 9h10M2 12h6"/></svg>}
          />
          <QuotaCard
            label="Revisi"
            value={subscription.quota_revise_remaining}
            icon={<svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 8a6 6 0 1 1 1.5 4M2 12V8h4"/></svg>}
          />
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          href="/generate"
          className="group flex items-center gap-4 px-5 py-4 rounded-xl bg-blue/[0.06] ring-1 ring-blue/20 hover:ring-blue/40 hover:bg-blue/[0.10] transition-all"
        >
          <div className="w-10 h-10 grid place-items-center rounded-lg bg-blue/15 ring-1 ring-blue/30 text-blue-soft shrink-0">
            <svg viewBox="0 0 16 16" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v14M1 8h14"/></svg>
          </div>
          <div>
            <p className="text-[14.5px] font-semibold text-white">Buat CCGD Baru</p>
            <p className="text-[12.5px] text-faint mt-0.5">Isi profil konten, generate dalam 45 detik</p>
          </div>
          <svg viewBox="0 0 16 16" className="w-4 h-4 text-faint group-hover:text-blue-soft ml-auto shrink-0 transition-colors" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5"/></svg>
        </Link>

        <Link
          href="/script"
          className="group flex items-center gap-4 px-5 py-4 rounded-xl bg-orange/[0.06] ring-1 ring-orange/20 hover:ring-orange/40 hover:bg-orange/[0.10] transition-all"
        >
          <div className="w-10 h-10 grid place-items-center rounded-lg bg-orange/15 ring-1 ring-orange/30 text-orange shrink-0">
            <svg viewBox="0 0 16 16" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2h8l3 3v9a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z"/><path d="M11 2v4h4"/></svg>
          </div>
          <div>
            <p className="text-[14.5px] font-semibold text-white">Buat Script</p>
            <p className="text-[12.5px] text-faint mt-0.5">Script video siap produksi dengan storyboard</p>
          </div>
          <svg viewBox="0 0 16 16" className="w-4 h-4 text-faint group-hover:text-orange ml-auto shrink-0 transition-colors" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5"/></svg>
        </Link>
      </div>

      {/* No plan CTA */}
      {!hasActivePlan && (
        <div className="rounded-xl bg-panel/80 ring-1 ring-orange/30 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <p className="text-[15px] font-semibold text-white">Mulai dengan Rp 25.000</p>
            <p className="mt-1 text-[13.5px] text-mute">Bayar sekali, 2× generate CCGD + 5× script + 5× revisi. Tanpa langganan.</p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13.5px] font-semibold text-white bg-orange hover:bg-orange-hov ring-1 ring-orange/60 transition-colors shrink-0"
          >
            Pilih Paket
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5"/></svg>
          </Link>
        </div>
      )}

      {/* Recent CCGD */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-semibold text-white">CCGD Terbaru</h2>
          {ccgds.length > 0 && (
            <Link href="/history" className="text-[12.5px] text-blue-soft hover:text-blue transition-colors">Lihat semua →</Link>
          )}
        </div>
        {ccgds.length === 0 ? (
          <div className="rounded-xl border border-white/[0.06] px-5 py-8 text-center">
            <p className="text-[14px] text-faint">Belum ada CCGD. Buat yang pertama sekarang.</p>
            <Link href="/generate" className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-blue-soft hover:text-blue transition-colors">
              Buat CCGD →
            </Link>
          </div>
        ) : (
          <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.05] divide-y divide-white/[0.04] overflow-hidden">
            {ccgds.map((ccgd) => <CCGDCard key={ccgd.id} ccgd={ccgd} />)}
          </div>
        )}
      </div>

      {/* Recent Scripts */}
      {scripts.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-semibold text-white">Script Terbaru</h2>
            <Link href="/history" className="text-[12.5px] text-blue-soft hover:text-blue transition-colors">Lihat semua →</Link>
          </div>
          <div className="rounded-xl bg-panel/60 ring-1 ring-white/[0.05] divide-y divide-white/[0.04] overflow-hidden">
            {scripts.map((script) => <ScriptCard key={script.id} script={script} />)}
          </div>
        </div>
      )}
    </div>
  )
}
