import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import type { Subscription } from '@/types/database'

export const metadata: Metadata = { title: 'Paket & Harga' }

function CheckIcon({ orange }: { orange?: boolean }) {
  return (
    <span className={`mt-0.5 ${orange ? 'text-orange' : 'text-blue-soft'}`}>✓</span>
  )
}

function ActiveBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-bold bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
      AKTIF
    </span>
  )
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>
}) {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params = await searchParams
  const isWelcome = params.welcome === '1'

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const sub = subscription as Subscription | null
  const activePlan = sub?.payment_status === 'active' ? sub.plan : null

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        {isWelcome && (
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] font-medium bg-emerald-500/10 ring-1 ring-emerald-500/25 text-emerald-300 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            Akun berhasil diverifikasi — selamat datang!
          </div>
        )}
        <h1 className="text-[26px] sm:text-[32px] font-bold text-white tracking-tightish">Pilih paket kamu</h1>
        <p className="text-[15px] text-mute">Mulai dari Rp 25rb sekali bayar. Upgrade kapan saja — tanpa kontrak.</p>
      </div>

      {/* Pricing grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch">
        {/* COBA DULU */}
        <div className="flex flex-col rounded-2xl bg-panel/80 ring-1 ring-white/[0.06] p-7">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="text-[13px] font-semibold tracking-wide uppercase text-blue-soft">Coba Dulu</div>
            <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide bg-blue/15 text-blue-soft ring-1 ring-blue/40">SEKALI BAYAR</span>
            {activePlan === 'coba_dulu' && <ActiveBadge />}
          </div>
          <div className="mt-4 flex items-baseline gap-1.5">
            <span className="text-[38px] font-extrabold text-white tracking-tighter2">Rp 25.000</span>
            <span className="text-[14px] text-faint">/ sekali</span>
          </div>
          <p className="mt-2 text-[14px] text-faint">Bayar sekali, buktikan sendiri.</p>
          <ul className="mt-6 space-y-3 text-[14px] flex-1">
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">2× Generate CCGD <span className="text-faint">(lifetime)</span></span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">5× Script Generator <span className="text-faint">(lifetime)</span></span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">5× Revisi via chat <span className="text-faint">(lifetime)</span></span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">Storyboard Export &amp; Download Markdown</span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">AI Premium model</span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">Eligible cashback Partner Program</span></li>
          </ul>
          <div className="mt-7">
            {activePlan === 'coba_dulu' ? (
              <div className="w-full text-center py-3 rounded-lg text-[14px] text-faint ring-1 ring-white/[0.06] bg-white/[0.02]">
                Paket aktif
              </div>
            ) : (
              <Link
                href="/payment/checkout?plan=coba_dulu"
                className="inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-[14.5px] font-semibold text-blue-soft bg-blue/[0.06] hover:bg-blue/[0.12] ring-1 ring-blue/45 hover:ring-blue/70 transition-colors"
              >
                Coba dulu Rp 25rb
              </Link>
            )}
          </div>
        </div>

        {/* CREATOR */}
        <div className="flex flex-col rounded-2xl bg-panel/80 ring-1 ring-white/[0.06] p-7">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="text-[13px] font-semibold tracking-wide uppercase text-blue-soft">Creator</div>
            {activePlan === 'creator' && <ActiveBadge />}
          </div>
          <div className="mt-4 flex items-baseline gap-1.5">
            <span className="text-[38px] font-extrabold text-white tracking-tighter2">Rp 75.000</span>
            <span className="text-[14px] text-faint">/ bulan</span>
          </div>
          <p className="mt-2 text-[14px] text-faint">Untuk yang mulai serius.</p>
          <ul className="mt-6 space-y-3 text-[14px] flex-1">
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">5× Generate CCGD <span className="text-faint">/ bulan</span></span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">10× Script Generator <span className="text-faint">/ bulan</span></span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">100× Revisi via chat <span className="text-faint">/ bulan</span></span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">Storyboard Export &amp; Download Markdown</span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">AI Premium model</span></li>
            <li className="flex gap-2.5"><CheckIcon /><span className="text-slate-200">Eligible cashback Partner Program</span></li>
          </ul>
          <div className="mt-7">
            {activePlan === 'creator' ? (
              <div className="w-full text-center py-3 rounded-lg text-[14px] text-faint ring-1 ring-white/[0.06] bg-white/[0.02]">
                Paket aktif
              </div>
            ) : (
              <Link
                href="/payment/checkout?plan=creator"
                className="inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-[14.5px] font-semibold text-blue-soft bg-blue/[0.06] hover:bg-blue/[0.12] ring-1 ring-blue/45 hover:ring-blue/70 transition-colors"
              >
                Pilih Creator
              </Link>
            )}
          </div>
        </div>

        {/* PRO */}
        <div className="pro-card relative flex flex-col rounded-2xl bg-gradient-to-br from-[#1E293B] via-[#1E293B] to-[#2A1F12] ring-1 ring-orange/40 p-7 lg:p-8 lg:-my-2">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold tracking-wide bg-orange text-white shadow-lg shadow-orange/30">
              <span className="font-mono">✦</span> Paling Worth
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="text-[13px] font-semibold tracking-wide uppercase text-orange">Pro</div>
            {activePlan === 'pro' && <ActiveBadge />}
          </div>
          <div className="mt-4 flex items-baseline gap-2 flex-wrap">
            <span className="text-[42px] font-extrabold text-white tracking-tighter2">Rp 149.000</span>
            <span className="text-[14px] text-faint">/bulan</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[13px] text-faint line-through">Rp 200.000/bulan</span>
            <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10.5px] font-bold bg-orange/15 text-orange ring-1 ring-orange/40">25% OFF</span>
          </div>
          <p className="mt-3 text-[14px] text-slate-300/90">Unlimited, semua akses.</p>
          <ul className="mt-6 space-y-3 text-[14px] flex-1">
            <li className="flex gap-2.5"><CheckIcon orange /><span className="text-slate-100">Unlimited Generate CCGD</span></li>
            <li className="flex gap-2.5"><CheckIcon orange /><span className="text-slate-100">Unlimited Script Generator</span></li>
            <li className="flex gap-2.5"><CheckIcon orange /><span className="text-slate-100">Unlimited Revisi via chat</span></li>
            <li className="flex gap-2.5"><CheckIcon orange /><span className="text-slate-100">Storyboard Export &amp; Download Markdown</span></li>
            <li className="flex gap-2.5"><CheckIcon orange /><span className="text-slate-100">AI Premium model</span></li>
            <li className="flex gap-2.5"><CheckIcon orange /><span className="text-slate-100">Eligible cashback Partner Program</span></li>
            <li className="flex gap-2.5"><CheckIcon orange /><span className="text-slate-100">Chat langsung dengan developer</span></li>
          </ul>
          <div className="mt-7">
            {activePlan === 'pro' ? (
              <div className="w-full text-center py-3 rounded-lg text-[14px] text-faint ring-1 ring-white/[0.06] bg-white/[0.02]">
                Paket aktif
              </div>
            ) : (
              <Link
                href="/payment/checkout?plan=pro"
                className="btn-primary inline-flex w-full items-center justify-center rounded-lg px-5 py-3.5 text-[15px] font-semibold text-white bg-orange hover:bg-orange-hov ring-1 ring-orange/60 transition-colors"
              >
                Pilih Pro
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Script Pack addon */}
      <div className="max-w-3xl mx-auto rounded-2xl bg-panel/60 ring-1 ring-white/[0.06] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="w-11 h-11 grid place-items-center rounded-lg bg-orange/15 ring-1 ring-orange/40 shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-orange" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M9 14h6M9 18h4" /></svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[15.5px] font-semibold text-white tracking-tightish">Script Pack</span>
              <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10.5px] font-bold bg-orange/15 text-orange ring-1 ring-orange/40">add-on</span>
            </div>
            <p className="mt-1 text-[13.5px] text-slate-300/85 leading-[1.55]">+20 script / bulan, stackable di paket apapun. Buat kamu yang lagi <span className="text-slate-100">batch produksi</span>.</p>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-4 sm:shrink-0">
          <div className="text-right">
            <div className="text-[20px] font-extrabold text-white tracking-tighter2 leading-none">Rp 29.000</div>
            <div className="text-[11.5px] text-faint mt-1">/ bulan</div>
          </div>
          <Link
            href="/payment/checkout?plan=addon_script"
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold text-orange bg-orange/[0.08] hover:bg-orange/[0.16] ring-1 ring-orange/40 hover:ring-orange/60 transition-colors"
          >
            Tambah
            <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
        </div>
      </div>

      <p className="text-center text-[13px] text-faint">
        Tidak ada kontrak. Batalkan kapan saja. Pembayaran aman via Midtrans.
      </p>
    </div>
  )
}
