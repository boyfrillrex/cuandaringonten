import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import LandingAnimations from '@/components/landing/LandingAnimations'

export const metadata: Metadata = {
  title: 'cuandaringonten — Dari Nol ke Channel Aktif Dalam Satu Dokumen',
  description:
    'cuandaringonten generate CCGD kamu: niche, script, tools, action plan, dan roadmap monetisasi — semuanya dalam satu klik.',
}

export default async function LandingPage() {
  // Server-side auth check — redirect logged-in users
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { createServerClient } = await import('@/lib/supabase/server')
      const supabase = await createServerClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (session) redirect('/dashboard')
    } catch {
      // env not configured yet — skip redirect
    }
  }

  return (
    <>
      <div className="text-slate-100 min-h-screen overflow-x-hidden">

        {/* Background layers */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0">
          <div className="absolute inset-0 grid-bg"></div>
          <div className="absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-slate-950 to-transparent"></div>
          <div
            className="absolute -top-40 right-[-10%] w-[640px] h-[640px] rounded-full opacity-[0.18]"
            style={{ background: 'radial-gradient(closest-side, rgba(59,130,246,0.55), transparent 70%)' }}
          ></div>
        </div>

        {/* Top nav */}
        <header className="relative z-10 max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-12 pt-6 sm:pt-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="relative inline-grid place-items-center w-8 h-8 rounded-md bg-blue/15 ring-1 ring-blue/40">
              <span className="font-mono text-blue-soft text-[13px] font-semibold tracking-tight">$_</span>
            </span>
            <span className="font-semibold tracking-tightish text-[18px] sm:text-[19px] lowercase">
              <span className="text-white">cuandari</span><span className="text-orange">ngonten</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-slate-300/90">
            <Link href="#features" className="hover:text-white transition-colors">Cara Kerja</Link>
            <Link href="/contoh-ccgd" className="hover:text-white transition-colors">Contoh CCGD</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Harga</Link>
            <Link href="/faq" className="hover:text-white transition-colors">FAQ</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden sm:inline text-sm text-slate-300 hover:text-white transition-colors">Masuk</Link>
            <Link href="/register" className="text-sm font-medium px-3.5 py-2 rounded-md bg-white/[0.06] hover:bg-white/[0.1] ring-1 ring-white/10 transition-colors">Daftar</Link>
          </div>
        </header>

        {/* HERO */}
        <main className="relative z-10">
          <section className="max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-12 pt-12 sm:pt-16 lg:pt-24 pb-20 lg:pb-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

              {/* LEFT 60% */}
              <div className="lg:col-span-7">

                {/* Eyebrow */}
                <div className="rise d1 inline-flex">
                  <span className="relative overflow-hidden eyebrow-shine inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] font-medium bg-blue/10 ring-1 ring-inset ring-blue/30 text-blue-soft">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-soft shadow-[0_0_10px_rgba(96,165,250,0.9)]"></span>
                    AI untuk Creator Indonesia
                    <span aria-hidden="true">🇮🇩</span>
                  </span>
                </div>

                {/* Headline */}
                <h1
                  className="rise d2 mt-6 sm:mt-7 font-extrabold tracking-tighter2 text-white text-[40px] leading-[1.05] sm:text-[56px] sm:leading-[1.04] lg:text-[68px] lg:leading-[1.02]"
                  style={{ textWrap: 'balance' } as React.CSSProperties}
                >
                  Dari Nol ke Channel Aktif —
                  <span className="block text-slate-300/95">Dalam Satu Dokumen.</span>
                </h1>

                {/* Sub-headline */}
                <p
                  className="rise d3 mt-6 max-w-[640px] text-[17px] sm:text-[18px] leading-[1.6] text-slate-300/90"
                  style={{ textWrap: 'pretty' } as React.CSSProperties}
                >
                  <span className="lowercase font-semibold"><span className="text-white">cuandari</span><span className="text-orange">ngonten</span></span>
                  {' '}generate <span className="font-mono text-blue-soft">CCGD</span> kamu: niche, script, tools,
                  action plan, dan roadmap monetisasi — semuanya dalam satu klik.
                </p>

                {/* CTAs */}
                <div id="cta" className="rise d4 mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
                  <Link
                    href="/register?plan=coba_dulu"
                    className="btn-primary group inline-flex items-center gap-2 rounded-lg bg-orange hover:bg-orange-hov px-5 py-3.5 text-[15px] font-semibold text-white transition-all ring-1 ring-orange/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange/80 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    Coba Dulu Rp 25rb →
                    <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                  <Link
                    href="/contoh-ccgd"
                    className="inline-flex items-center gap-2 rounded-lg px-5 py-3.5 text-[15px] font-semibold text-blue-soft bg-blue/[0.06] hover:bg-blue/[0.12] ring-1 ring-blue/45 hover:ring-blue/70 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    Lihat Contoh CCGD
                    <svg className="w-4 h-4 opacity-80" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M4 3h6l3 3v7a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                      <path d="M10 3v3h3" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </div>

                {/* Social proof */}
                <div className="rise d5 mt-7 flex items-center gap-3 text-[13.5px] text-faint">
                  <div className="flex -space-x-2" aria-hidden="true">
                    <span className="w-6 h-6 rounded-full ring-2 ring-slate-950 bg-[conic-gradient(at_30%_30%,#60A5FA,#1D4ED8,#0F172A)]"></span>
                    <span className="w-6 h-6 rounded-full ring-2 ring-slate-950 bg-[conic-gradient(at_70%_30%,#F97316,#7C2D12,#0F172A)]"></span>
                    <span className="w-6 h-6 rounded-full ring-2 ring-slate-950 bg-[conic-gradient(at_30%_70%,#22D3EE,#0E7490,#0F172A)]"></span>
                    <span className="w-6 h-6 rounded-full ring-2 ring-slate-950 bg-[conic-gradient(at_70%_70%,#A78BFA,#4C1D95,#0F172A)]"></span>
                  </div>
                  <span><span className="text-blue-soft mr-1">✦</span>Dipakai 200+ creator Indonesia</span>
                </div>

              </div>

              {/* RIGHT 40% — Animated CCGD terminal */}
              <div className="lg:col-span-5 relative">
                <div aria-hidden="true" className="absolute -inset-10 -z-10">
                  <div className="absolute inset-0 blue-glow"></div>
                </div>

                <div className="rise d3 relative">
                  <div aria-hidden="true" className="absolute -inset-px rounded-2xl bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>

                  <div className="relative rounded-2xl bg-panel/95 ring-1 ring-white/[0.06] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] overflow-hidden backdrop-blur-sm">
                    {/* Title bar */}
                    <div className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]"></span>
                      </div>
                      <div className="flex-1 flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-950/60 ring-1 ring-white/[0.04] font-mono text-[11.5px] text-faint truncate">
                        <svg className="w-3 h-3 text-emerald-400/80" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M5 7V5a3 3 0 016 0v2m-7 0h8a1 1 0 011 1v5a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                        </svg>
                        <span><span className="text-slate-300">cuandari</span><span className="text-orange">ngonten</span><span className="text-slate-300">.id</span><span className="text-faint">/dashboard/</span><span id="route" className="text-blue-soft">generate</span></span>
                      </div>
                      <div className="ml-auto hidden sm:flex items-center gap-1.5 font-mono text-[10.5px] text-faint">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]"></span>
                        live
                      </div>
                    </div>

                    {/* Body — two acts */}
                    <div className="relative h-[460px] sm:h-[500px] overflow-hidden">

                      {/* ACT 1 — FORM */}
                      <div id="act-form" className="absolute inset-0 px-5 py-5 transition-all duration-500">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <div className="text-[15px] font-semibold text-white tracking-tightish">Buat CCGD Baru</div>
                            <div className="text-[12px] text-faint mt-0.5">Isi profil kamu — AI yang racik strategi</div>
                          </div>
                          <div className="font-mono text-[10.5px] text-faint">
                            step <span id="formStep" className="text-blue-soft">1</span>/4
                          </div>
                        </div>

                        <div className="space-y-3.5">
                          {/* Field: Niche category */}
                          <div>
                            <label className="block text-[11.5px] text-faint mb-1.5">Kategori Minat</label>
                            <div id="f-cat" className="field relative flex items-center justify-between px-3 py-2.5 rounded-md bg-slate-950/60 ring-1 ring-white/[0.06] text-[13px] text-slate-400 cursor-default">
                              <span className="f-cat-val">Pilih kategori…</span>
                              <svg className="w-3.5 h-3.5 text-faint" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                                <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                              <div id="f-cat-menu" className="hidden absolute left-0 right-0 top-full mt-1 z-10 rounded-md bg-slate-900 ring-1 ring-white/10 shadow-xl py-1 text-slate-200 text-[12.5px]">
                                <div className="px-3 py-1.5 hover:bg-white/[0.04]">Beauty &amp; Skincare</div>
                                <div className="px-3 py-1.5 hover:bg-white/[0.04]">Gaming</div>
                                <div data-hl="" className="px-3 py-1.5 bg-blue/15 text-blue-soft">Personal Finance</div>
                                <div className="px-3 py-1.5 hover:bg-white/[0.04]">Food &amp; Cooking</div>
                                <div className="px-3 py-1.5 hover:bg-white/[0.04]">Tech Review</div>
                              </div>
                            </div>
                          </div>

                          {/* Field: Sub-niche */}
                          <div>
                            <label className="block text-[11.5px] text-faint mb-1.5">Sub-niche / Spesialisasi</label>
                            <div id="f-sub" className="field flex items-center px-3 py-2.5 rounded-md bg-slate-950/60 ring-1 ring-white/[0.06] text-[13px]">
                              <span id="f-sub-val" className="text-slate-200 font-mono"></span><span id="f-sub-caret" className="caret hidden"></span>
                              <span id="f-sub-ph" className="text-slate-500">misal: investasi reksadana untuk pemula</span>
                            </div>
                          </div>

                          {/* Field: Platform multi-select */}
                          <div>
                            <label className="block text-[11.5px] text-faint mb-1.5">Target Platform</label>
                            <div id="f-plat" className="flex flex-wrap gap-1.5">
                              <button data-p="tiktok" className="chip px-2.5 py-1.5 rounded-md text-[12px] ring-1 ring-white/[0.08] bg-white/[0.03] text-slate-300 transition-all">TikTok</button>
                              <button data-p="ig" className="chip px-2.5 py-1.5 rounded-md text-[12px] ring-1 ring-white/[0.08] bg-white/[0.03] text-slate-300 transition-all">Instagram Reels</button>
                              <button data-p="yt" className="chip px-2.5 py-1.5 rounded-md text-[12px] ring-1 ring-white/[0.08] bg-white/[0.03] text-slate-300 transition-all">YouTube Shorts</button>
                              <button data-p="ytl" className="chip px-2.5 py-1.5 rounded-md text-[12px] ring-1 ring-white/[0.08] bg-white/[0.03] text-slate-300 transition-all">YouTube Long</button>
                            </div>
                          </div>

                          {/* Row: 2 small selects */}
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11.5px] text-faint mb-1.5">Waktu / hari</label>
                              <div id="f-time" className="field flex items-center justify-between px-3 py-2.5 rounded-md bg-slate-950/60 ring-1 ring-white/[0.06] text-[13px] text-slate-400">
                                <span className="f-time-val">—</span>
                                <svg className="w-3.5 h-3.5 text-faint" viewBox="0 0 12 12" fill="none"><path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11.5px] text-faint mb-1.5">Tujuan Monetisasi</label>
                              <div id="f-goal" className="field flex items-center justify-between px-3 py-2.5 rounded-md bg-slate-950/60 ring-1 ring-white/[0.06] text-[13px] text-slate-400">
                                <span className="f-goal-val">—</span>
                                <svg className="w-3.5 h-3.5 text-faint" viewBox="0 0 12 12" fill="none"><path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                              </div>
                            </div>
                          </div>

                          {/* Submit button */}
                          <button
                            id="f-submit"
                            className="w-full mt-1 inline-flex items-center justify-center gap-2 rounded-md py-3 text-[14px] font-semibold bg-orange/20 text-orange/60 ring-1 ring-orange/30 cursor-not-allowed transition-all"
                          >
                            <span id="f-submit-label">Lengkapi form dulu…</span>
                          </button>
                        </div>
                      </div>

                      {/* ACT 2 — GENERATING */}
                      <div id="act-gen" className="absolute inset-0 px-5 py-5 opacity-0 translate-y-3 pointer-events-none transition-all duration-500">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="relative w-7 h-7 grid place-items-center rounded-md bg-blue/10 ring-1 ring-blue/30">
                              <svg id="genSpin" className="spin w-4 h-4 text-blue-soft" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3"></circle>
                                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
                              </svg>
                            </div>
                            <div>
                              <div id="genTitle" className="text-[14px] font-semibold text-white tracking-tightish">CCGD sedang disiapkan…</div>
                              <div id="genSub" className="text-[11.5px] text-faint">estimasi 30–60 detik · jangan tutup tab</div>
                            </div>
                          </div>
                          <div className="font-mono text-[10.5px] text-faint">
                            <span id="progressLabel">0/7</span>
                          </div>
                        </div>

                        {/* Progress bar */}
                        <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden mb-3">
                          <div id="progressBar" className="h-full bg-blue transition-[width] duration-500 ease-out" style={{ width: '0%' }}></div>
                        </div>

                        {/* Streaming sections list */}
                        <div id="genList" className="term-scroll font-mono text-[12px] leading-[1.6] space-y-1.5 h-[330px] sm:h-[370px] overflow-hidden pr-1"></div>

                        {/* Done summary */}
                        <div id="genDone" className="hidden mt-3 flex items-center justify-between gap-2 rounded-md bg-emerald-500/[0.08] ring-1 ring-emerald-500/25 px-3 py-2">
                          <div className="flex items-center gap-2 text-[12px] text-emerald-300">
                            <span className="font-mono">✓</span>
                            <span>CCGD siap · 7 sections · <span className="text-emerald-200">draft.md</span></span>
                          </div>
                          <span className="font-mono text-[10.5px] text-emerald-300/70">42.6s</span>
                        </div>
                      </div>

                    </div>

                    {/* Status bar */}
                    <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/[0.06] bg-white/[0.02] font-mono text-[11px] text-faint">
                      <div className="flex items-center gap-3">
                        <span className="text-blue-soft">id-ID</span>
                        <span className="hidden sm:inline">•</span>
                        <span className="hidden sm:inline">CCGD v1</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span id="quotaLabel">3 generate tersisa</span>
                      </div>
                    </div>
                  </div>

                  {/* Floating chip */}
                  <div id="chip2" aria-hidden="true" className="opacity-0 transition-opacity duration-500 hidden sm:flex absolute -right-3 bottom-20 items-center gap-1.5 rounded-md bg-slate-900/85 backdrop-blur ring-1 ring-white/10 px-2.5 py-1.5 font-mono text-[11px] text-orange shadow-xl">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange"></span> Rp 2.4jt / bulan · bulan-3
                  </div>
                </div>
              </div>

            </div>

            {/* Meta strip */}
            <div className="rise d6 mt-16 sm:mt-20 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-6 max-w-3xl">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">output</div>
                <div className="mt-1 text-[15px] text-slate-200">7 sections, 1 dokumen</div>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">waktu</div>
                <div className="mt-1 text-[15px] text-slate-200">±45 detik</div>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">format</div>
                <div className="mt-1 text-[15px] text-slate-200">Markdown siap pakai</div>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">harga</div>
                <div className="mt-1 text-[15px] text-slate-200">Mulai Rp 25.000 sekali bayar</div>
              </div>
            </div>

          </section>

          {/* ================================================================
              SECTION 2 — FEATURES
              ================================================================ */}
          <section id="features" className="relative max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-12 py-24 sm:py-28 lg:py-32">
            <div className="max-w-2xl mx-auto text-center">
              <div className="reveal inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] font-medium bg-blue/10 ring-1 ring-inset ring-blue/30 text-blue-soft">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-soft"></span>
                Apa yang kamu dapat
              </div>
              <h2
                className="reveal delay-1 mt-6 font-extrabold tracking-tighter2 text-white text-[34px] sm:text-[44px] lg:text-[52px] leading-[1.05]"
                style={{ textWrap: 'balance' } as React.CSSProperties}
              >
                Satu generate. <span className="text-slate-300/95">Tujuh senjata untuk channel-mu.</span>
              </h2>
              <p
                className="reveal delay-2 mt-5 text-[16px] sm:text-[17px] text-slate-300/90 leading-[1.6]"
                style={{ textWrap: 'pretty' } as React.CSSProperties}
              >
                CCGD bukan dokumen biasa — ini battle plan lengkap yang bisa kamu eksekusi hari ini.
              </p>
            </div>

            {/* 6 cards */}
            <div className="mt-14 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {/* Card 1 */}
              <div className="reveal feat-card group rounded-2xl bg-panel/80 ring-1 ring-blue/20 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 grid place-items-center rounded-lg bg-blue/15 ring-1 ring-blue/30 text-[18px]">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>
                  </div>
                  <div className="font-mono text-[10.5px] text-faint">01</div>
                </div>
                <h3 className="mt-5 text-[18px] font-semibold text-white tracking-tightish">Niche Blueprint</h3>
                <p className="mt-2 text-[14.5px] text-slate-300/85 leading-[1.6]">AI analisis niche paling underserved di Indonesia — lengkap dengan benchmark kompetitor dan unique angle channel kamu.</p>
              </div>

              {/* Card 2 */}
              <div className="reveal delay-1 feat-card group rounded-2xl bg-panel/80 ring-1 ring-blue/20 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 grid place-items-center rounded-lg bg-blue/15 ring-1 ring-blue/30">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="13" rx="2" /><path d="M8 21h8M12 18v3" /></svg>
                  </div>
                  <div className="font-mono text-[10.5px] text-faint">02</div>
                </div>
                <h3 className="mt-5 text-[18px] font-semibold text-white tracking-tightish">Channel Identity</h3>
                <p className="mt-2 text-[14.5px] text-slate-300/85 leading-[1.6]">Tiga opsi nama channel, bio siap pakai, tone of voice, dan persona audience yang spesifik.</p>
              </div>

              {/* Card 3 */}
              <div className="reveal delay-2 feat-card group rounded-2xl bg-panel/80 ring-1 ring-blue/20 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 grid place-items-center rounded-lg bg-blue/15 ring-1 ring-blue/30">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /></svg>
                  </div>
                  <div className="font-mono text-[10.5px] text-faint">03</div>
                </div>
                <h3 className="mt-5 text-[18px] font-semibold text-white tracking-tightish">30-Day Action Plan</h3>
                <p className="mt-2 text-[14.5px] text-slate-300/85 leading-[1.6]">Roadmap minggu per minggu dari setup sampai video ketiga — tidak ada alasan untuk stuck di hari pertama.</p>
              </div>

              {/* Card 4 */}
              <div className="reveal feat-card group rounded-2xl bg-panel/80 ring-1 ring-blue/20 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 grid place-items-center rounded-lg bg-blue/15 ring-1 ring-blue/30">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 1 5 5l-2.4 2.4-5-5 2.4-2.4z" /><path d="M12.3 8.7L4 17v3h3l8.3-8.3" /></svg>
                  </div>
                  <div className="font-mono text-[10.5px] text-faint">04</div>
                </div>
                <h3 className="mt-5 text-[18px] font-semibold text-white tracking-tightish">Tools Stack</h3>
                <p className="mt-2 text-[14.5px] text-slate-300/85 leading-[1.6]">Tabel lengkap tools yang kamu butuhkan: nama, fungsi, harga, dan alternatif gratis — dikurasi untuk creator Indonesia.</p>
              </div>

              {/* Card 5 */}
              <div className="reveal delay-1 feat-card group rounded-2xl bg-panel/80 ring-1 ring-blue/20 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 grid place-items-center rounded-lg bg-blue/15 ring-1 ring-blue/30">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v18M16 7H9.5a2.5 2.5 0 0 0 0 5h5a2.5 2.5 0 0 1 0 5H7" /></svg>
                  </div>
                  <div className="font-mono text-[10.5px] text-faint">05</div>
                </div>
                <h3 className="mt-5 text-[18px] font-semibold text-white tracking-tightish">Monetization Roadmap</h3>
                <p className="mt-2 text-[14.5px] text-slate-300/85 leading-[1.6]">Tiga milestone dari 0 hingga 10.000+ followers — lengkap dengan estimasi pendapatan dalam IDR.</p>
              </div>

              {/* Card 6 */}
              <div className="reveal delay-2 feat-card group rounded-2xl bg-panel/80 ring-1 ring-blue/20 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 grid place-items-center rounded-lg bg-blue/15 ring-1 ring-blue/30">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-blue-soft" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M9 4v16" /></svg>
                  </div>
                  <div className="font-mono text-[10.5px] text-faint">06</div>
                </div>
                <h3 className="mt-5 text-[18px] font-semibold text-white tracking-tightish">Content Tracker Template</h3>
                <p className="mt-2 text-[14.5px] text-slate-300/85 leading-[1.6]">Tabel siap copy-paste ke Google Sheets. Lacak setiap konten dari ide sampai publish tanpa ribet.</p>
              </div>
            </div>

            {/* Card 7 — crown jewel */}
            <div
              className="reveal mt-4 sm:mt-5 relative rounded-2xl overflow-hidden ring-1 ring-orange/40 bg-gradient-to-br from-[#1E293B] via-[#1E293B] to-[#2A1F12]"
              style={{ boxShadow: '0 0 0 1px rgba(249,115,22,0.20), 0 30px 60px -25px rgba(249,115,22,0.35)' }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 p-6 sm:p-8 lg:p-10 items-center">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold bg-orange/15 ring-1 ring-orange/40 text-orange">
                      <span className="font-mono">★</span> the crown jewel
                    </span>
                    <span className="font-mono text-[10.5px] text-faint">07</span>
                  </div>
                  <h3 className="text-[24px] sm:text-[28px] font-extrabold text-white tracking-tightish">Production-Ready Script</h3>
                  <p
                    className="mt-3 text-[15.5px] text-slate-300/90 leading-[1.65]"
                    style={{ textWrap: 'pretty' } as React.CSSProperties}
                  >
                    Satu script lengkap untuk video pertama kamu: <span className="text-orange font-semibold">Hook 3 detik</span>, build-up, climax, CTA — didesain untuk menahan penonton sampai detik terakhir.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[12px] font-mono bg-white/[0.04] ring-1 ring-white/[0.08] text-slate-300">Hook 3s</span>
                    <span className="px-2.5 py-1 rounded-md text-[12px] font-mono bg-white/[0.04] ring-1 ring-white/[0.08] text-slate-300">Konteks 10s</span>
                    <span className="px-2.5 py-1 rounded-md text-[12px] font-mono bg-white/[0.04] ring-1 ring-white/[0.08] text-slate-300">Build-up</span>
                    <span className="px-2.5 py-1 rounded-md text-[12px] font-mono bg-white/[0.04] ring-1 ring-white/[0.08] text-slate-300">Climax</span>
                    <span className="px-2.5 py-1 rounded-md text-[12px] font-mono bg-white/[0.04] ring-1 ring-white/[0.08] text-slate-300">CTA / Outro</span>
                    <span className="px-2.5 py-1 rounded-md text-[12px] font-mono bg-orange/15 ring-1 ring-orange/40 text-orange">+ B-roll suggestions</span>
                  </div>
                </div>
                {/* Mini script preview */}
                <div className="lg:col-span-5">
                  <div className="rounded-xl bg-slate-950/70 ring-1 ring-white/[0.06] p-4 font-mono text-[12px] leading-[1.6] text-slate-300/90">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5F57]"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FEBC2E]"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#28C840]"></span>
                      </div>
                      <span className="text-faint text-[10.5px]">script.md</span>
                    </div>
                    <div><span className="text-orange">[HOOK 0:00–0:03]</span></div>
                    <div className="text-slate-200">&quot;gaji 4 juta, masih bisa nabung?&quot;</div>
                    <div className="mt-2"><span className="text-blue-soft">[KONTEKS 0:03–0:13]</span></div>
                    <div className="text-slate-200">&quot;gw udah 2 tahun coba, ini hasilnya…&quot;</div>
                    <div className="mt-2"><span className="text-blue-soft">[CLIMAX 0:35–0:50]</span></div>
                    <div className="text-slate-200">&quot;3 reksadana yang gw pegang sekarang&quot;</div>
                    <div className="mt-2"><span className="text-orange">[CTA 0:55–1:00]</span></div>
                    <div className="text-slate-200">&quot;komen &apos;AJARIN&apos; buat part 2&quot;</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              SECTION 3 — PRICING
              ================================================================ */}
          <section id="pricing" className="relative max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-12 py-24 sm:py-28 lg:py-32">
            <div className="max-w-2xl mx-auto text-center">
              <div className="reveal inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] font-medium bg-blue/10 ring-1 ring-inset ring-blue/30 text-blue-soft">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-soft"></span>
                Harga
              </div>
              <h2
                className="reveal delay-1 mt-6 font-extrabold tracking-tighter2 text-white text-[34px] sm:text-[44px] lg:text-[52px] leading-[1.05]"
                style={{ textWrap: 'balance' } as React.CSSProperties}
              >
                Pilih paket kamu
              </h2>
              <p className="reveal delay-2 mt-5 text-[16px] sm:text-[17px] text-slate-300/90 leading-[1.6]">
                Mulai dari Rp 25rb sekali bayar. Upgrade kapan saja — tanpa kontrak.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch">
              {/* COBA DULU */}
              <div className="reveal flex flex-col rounded-2xl bg-panel/80 ring-1 ring-white/[0.06] p-7">
                <div className="flex items-center gap-2">
                  <div className="text-[13px] font-semibold tracking-wide uppercase text-blue-soft">Coba Dulu</div>
                  <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide bg-blue/15 text-blue-soft ring-1 ring-blue/40">SEKALI BAYAR</span>
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-[40px] font-extrabold text-white tracking-tighter2">Rp 25.000</span>
                  <span className="text-[14px] text-faint">/ sekali</span>
                </div>
                <p className="mt-2 text-[14px] text-faint">Bayar sekali, buktikan sendiri.</p>
                <ul className="mt-6 space-y-3 text-[14px]">
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">2× Generate CCGD <span className="text-faint">(lifetime)</span></span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">5× Script Generator <span className="text-faint">(lifetime)</span></span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">5× Revisi via chat <span className="text-faint">(lifetime)</span></span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">Storyboard Export &amp; Download Markdown</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">AI Premium model</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">Eligible cashback Partner Program</span></li>
                </ul>
                <Link href="/register?plan=coba_dulu" className="mt-auto pt-7">
                  <span className="inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-[14.5px] font-semibold text-blue-soft bg-blue/[0.06] hover:bg-blue/[0.12] ring-1 ring-blue/45 hover:ring-blue/70 transition-colors">
                    Coba dulu Rp 25rb
                  </span>
                </Link>
              </div>

              {/* CREATOR */}
              <div className="reveal delay-1 flex flex-col rounded-2xl bg-panel/80 ring-1 ring-white/[0.06] p-7">
                <div className="text-[13px] font-semibold tracking-wide uppercase text-blue-soft">Creator</div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-[40px] font-extrabold text-white tracking-tighter2">Rp 75.000</span>
                  <span className="text-[14px] text-faint">/ bulan</span>
                </div>
                <p className="mt-2 text-[14px] text-faint">Untuk yang mulai serius.</p>
                <ul className="mt-6 space-y-3 text-[14px]">
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">5× Generate CCGD <span className="text-faint">/ bulan</span></span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">10× Script Generator <span className="text-faint">/ bulan</span></span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">100× Revisi via chat <span className="text-faint">/ bulan</span></span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">Storyboard Export &amp; Download Markdown</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">AI Premium model</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-blue-soft">✓</span><span className="text-slate-200">Eligible cashback Partner Program</span></li>
                </ul>
                <Link href="/register?plan=creator" className="mt-auto pt-7">
                  <span className="inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-[14.5px] font-semibold text-blue-soft bg-blue/[0.06] hover:bg-blue/[0.12] ring-1 ring-blue/45 hover:ring-blue/70 transition-colors">
                    Pilih Creator
                  </span>
                </Link>
              </div>

              {/* PRO */}
              <div className="reveal delay-2 pro-card relative flex flex-col rounded-2xl bg-gradient-to-br from-[#1E293B] via-[#1E293B] to-[#2A1F12] ring-1 ring-orange/40 p-7 lg:p-8 lg:-my-2">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold tracking-wide bg-orange text-white shadow-lg shadow-orange/30">
                    <span className="font-mono">✦</span> Paling Worth
                  </span>
                </div>
                <div className="text-[13px] font-semibold tracking-wide uppercase text-orange">Pro</div>
                <div className="mt-4 flex items-baseline gap-2 flex-wrap">
                  <span className="text-[44px] font-extrabold text-white tracking-tighter2">Rp 149.000</span>
                  <span className="text-[14px] text-faint">/bulan</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[13px] text-faint line-through">Rp 200.000/bulan</span>
                  <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10.5px] font-bold bg-orange/15 text-orange ring-1 ring-orange/40">25% OFF</span>
                </div>
                <p className="mt-3 text-[14px] text-slate-300/90">Unlimited, semua akses.</p>
                <ul className="mt-6 space-y-3 text-[14px]">
                  <li className="flex gap-2.5"><span className="mt-0.5 text-orange">✓</span><span className="text-slate-100">Unlimited Generate CCGD</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-orange">✓</span><span className="text-slate-100">Unlimited Script Generator</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-orange">✓</span><span className="text-slate-100">Unlimited Revisi via chat</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-orange">✓</span><span className="text-slate-100">Storyboard Export &amp; Download Markdown</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-orange">✓</span><span className="text-slate-100">AI Premium model</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-orange">✓</span><span className="text-slate-100">Eligible cashback Partner Program</span></li>
                  <li className="flex gap-2.5"><span className="mt-0.5 text-orange">✓</span><span className="text-slate-100">Chat langsung dengan developer</span></li>
                </ul>
                <Link href="/register?plan=pro" className="mt-auto pt-7">
                  <span className="btn-primary inline-flex w-full items-center justify-center rounded-lg px-5 py-3.5 text-[15px] font-semibold text-white bg-orange hover:bg-orange-hov ring-1 ring-orange/60 transition-colors">
                    Pilih Pro
                  </span>
                </Link>
              </div>
            </div>

            {/* Script Pack addon */}
            <div className="reveal delay-3 mt-10 max-w-3xl mx-auto rounded-2xl bg-panel/60 ring-1 ring-white/[0.06] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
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
                  href="/register?plan=addon_script"
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold text-orange bg-orange/[0.08] hover:bg-orange/[0.16] ring-1 ring-orange/40 hover:ring-orange/60 transition-colors"
                >
                  Tambah
                  <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Link>
              </div>
            </div>

            <p className="reveal delay-4 mt-8 text-center text-[13px] text-faint">
              Tidak ada kontrak. Batalkan kapan saja. Pembayaran aman via Midtrans.
            </p>
          </section>
        </main>

        {/* ================================================================
            SECTION 4 — FOOTER
            ================================================================ */}
        <footer id="footer" className="relative z-10 mt-8 border-t border-white/[0.06] bg-[#0B1220]">
          <div className="max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-12 py-14 sm:py-16">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">
              {/* Brand */}
              <div className="col-span-2 md:col-span-1">
                <Link href="/" className="flex items-center gap-2.5">
                  <span className="relative inline-grid place-items-center w-8 h-8 rounded-md bg-blue/15 ring-1 ring-blue/40">
                    <span className="font-mono text-blue-soft text-[13px] font-semibold tracking-tight">$_</span>
                  </span>
                  <span className="font-semibold tracking-tightish text-[18px] lowercase">
                    <span className="text-white">cuandari</span><span className="text-orange">ngonten</span>
                  </span>
                </Link>
                <p className="mt-4 text-[14px] text-mute leading-[1.6] max-w-xs">
                  AI untuk content creator Indonesia.
                </p>
              </div>

              {/* Produk */}
              <div>
                <h4 className="text-[12px] font-semibold tracking-[0.14em] uppercase text-slate-200">Produk</h4>
                <ul className="mt-4 space-y-2.5 text-[14px]">
                  <li><Link href="#features" className="text-mute hover:text-blue-soft transition-colors">Fitur</Link></li>
                  <li><Link href="#pricing" className="text-mute hover:text-blue-soft transition-colors">Harga</Link></li>
                  <li><Link href="/contoh-ccgd" className="text-mute hover:text-blue-soft transition-colors">Contoh CCGD</Link></li>
                  <li><Link href="/changelog" className="text-mute hover:text-blue-soft transition-colors">Changelog</Link></li>
                </ul>
              </div>

              {/* Support */}
              <div>
                <h4 className="text-[12px] font-semibold tracking-[0.14em] uppercase text-slate-200">Support</h4>
                <ul className="mt-4 space-y-2.5 text-[14px]">
                  <li><Link href="/faq" className="text-mute hover:text-blue-soft transition-colors">FAQ</Link></li>
                  <li><a href="mailto:halo@cuandaringonten.com" className="text-mute hover:text-blue-soft transition-colors">Hubungi Kami</a></li>
                  <li><Link href="/privasi" className="text-mute hover:text-blue-soft transition-colors">Kebijakan Privasi</Link></li>
                  <li><Link href="/syarat" className="text-mute hover:text-blue-soft transition-colors">Syarat &amp; Ketentuan</Link></li>
                </ul>
              </div>

              {/* Social */}
              <div>
                <h4 className="text-[12px] font-semibold tracking-[0.14em] uppercase text-slate-200">Ikuti Kami</h4>
                <div className="mt-4 flex items-center gap-2.5">
                  <a href="#" aria-label="TikTok" className="w-10 h-10 grid place-items-center rounded-md bg-white/[0.04] ring-1 ring-white/[0.08] text-mute hover:text-blue-soft hover:ring-blue/45 transition-colors">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
                      <path d="M16.5 3.5c.3 1.7 1.2 3 2.7 3.7.8.4 1.7.6 2.6.6v3.1c-1.7 0-3.3-.5-4.7-1.4v6.4a5.7 5.7 0 1 1-5.7-5.7c.3 0 .6 0 .9.1v3.2a2.6 2.6 0 1 0 1.8 2.5V3.5h2.4z" />
                    </svg>
                  </a>
                  <a href="#" aria-label="Instagram" className="w-10 h-10 grid place-items-center rounded-md bg-white/[0.04] ring-1 ring-white/[0.08] text-mute hover:text-blue-soft hover:ring-blue/45 transition-colors">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" />
                    </svg>
                  </a>
                  <a href="#" aria-label="YouTube" className="w-10 h-10 grid place-items-center rounded-md bg-white/[0.04] ring-1 ring-white/[0.08] text-mute hover:text-blue-soft hover:ring-blue/45 transition-colors">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
                      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.7-1.8C18.2 5 12 5 12 5s-6.2 0-7.9.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.7 1.8C5.8 19 12 19 12 19s6.2 0 7.9-.4a2.5 2.5 0 0 0 1.7-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* Divider + copyright */}
            <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-[13px] text-faint">© 2026 cuandaringonten. All rights reserved.</p>
              <p className="text-[12px] text-faint font-mono">made for creator Indonesia 🇮🇩</p>
            </div>
          </div>
        </footer>

      </div>

      <LandingAnimations />
    </>
  )
}
