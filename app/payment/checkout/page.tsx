import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createServerClient } from '@/lib/supabase/server'
import CheckoutButton from '@/components/payment/CheckoutButton'

export const metadata: Metadata = { title: 'Checkout' }

const PLAN_INFO: Record<string, {
  label: string
  price: number
  priceLabel: string
  description: string
  features: string[]
  isAddon?: boolean
  highlight?: boolean
}> = {
  coba_dulu: {
    label: 'Coba Dulu',
    price: 25000,
    priceLabel: 'Rp 25.000 / sekali bayar',
    description: 'Bayar sekali, buktikan sendiri.',
    features: [
      '2× Generate CCGD (lifetime)',
      '5× Script Generator (lifetime)',
      '5× Revisi via chat (lifetime)',
      'Storyboard Export & Download Markdown',
      'AI Premium model',
      'Eligible cashback Partner Program',
    ],
  },
  creator: {
    label: 'Creator',
    price: 75000,
    priceLabel: 'Rp 75.000 / bulan',
    description: 'Untuk yang mulai serius.',
    features: [
      '5× Generate CCGD / bulan',
      '10× Script Generator / bulan',
      '100× Revisi via chat / bulan',
      'Storyboard Export & Download Markdown',
      'AI Premium model',
      'Eligible cashback Partner Program',
    ],
  },
  pro: {
    label: 'Pro',
    price: 149000,
    priceLabel: 'Rp 149.000 / bulan',
    description: 'Unlimited, semua akses.',
    highlight: true,
    features: [
      'Unlimited Generate CCGD',
      'Unlimited Script Generator',
      'Unlimited Revisi via chat',
      'Storyboard Export & Download Markdown',
      'AI Premium model',
      'Eligible cashback Partner Program',
      'Chat langsung dengan developer',
    ],
  },
  addon_script: {
    label: 'Script Pack',
    price: 29000,
    priceLabel: 'Rp 29.000 / bulan',
    description: '+20 script / bulan, stackable di paket apapun.',
    isAddon: true,
    features: [
      '+20 Script Generator tambahan / bulan',
      'Stackable di paket Coba Dulu, Creator, atau Pro',
      'Cocok untuk batch produksi konten',
    ],
  },
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: { plan?: string }
}) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?redirect=/pricing')

  const plan = searchParams.plan ?? ''
  const info = PLAN_INFO[plan]
  if (!info) redirect('/pricing')

  return (
    <div className="min-h-screen bg-ink text-white flex flex-col">
      {/* Top bar */}
      <header className="border-b border-white/[0.06] px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="relative inline-grid place-items-center w-7 h-7 rounded-md bg-blue/15 ring-1 ring-blue/40">
            <span className="font-mono text-blue-soft text-[12px] font-semibold">$_</span>
          </span>
          <span className="font-semibold tracking-tightish text-[17px] lowercase">
            <span className="text-white">cuandari</span><span className="text-orange">ngonten</span>
          </span>
        </Link>
        <Link href="/pricing" className="text-[13px] text-faint hover:text-slate-300 transition-colors">
          ← Kembali
        </Link>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          {/* Plan card */}
          <div className={`rounded-2xl p-6 ring-1 ${
            info.highlight
              ? 'bg-gradient-to-br from-[#1E293B] via-[#1E293B] to-[#2A1F12] ring-orange/40'
              : 'bg-panel/80 ring-white/[0.08]'
          }`}>
            {info.highlight && (
              <div className="mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold tracking-wide bg-orange text-white">
                  <span className="font-mono">✦</span> Paling Worth
                </span>
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`text-[12px] font-bold tracking-widest uppercase ${info.highlight ? 'text-orange' : 'text-blue-soft'}`}>
                  {info.label}
                  {info.isAddon && (
                    <span className="ml-2 px-1.5 py-0.5 rounded bg-orange/15 text-orange ring-1 ring-orange/40 text-[10px]">add-on</span>
                  )}
                </p>
                <p className="mt-2 text-[28px] font-extrabold text-white tracking-tighter2 leading-none">
                  {info.priceLabel.split('/')[0].trim()}
                </p>
                {info.priceLabel.includes('/') && (
                  <p className="mt-0.5 text-[13px] text-faint">/{info.priceLabel.split('/')[1].trim()}</p>
                )}
              </div>
            </div>

            <p className="mt-3 text-[13.5px] text-mute">{info.description}</p>

            <ul className="mt-5 space-y-2.5">
              {info.features.map((f) => (
                <li key={f} className="flex gap-2.5 text-[13.5px]">
                  <span className={`mt-0.5 shrink-0 ${info.highlight ? 'text-orange' : 'text-blue-soft'}`}>✓</span>
                  <span className="text-slate-200">{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Checkout button */}
          <CheckoutButton
            plan={plan}
            planLabel={info.label}
            price={info.price}
            clientKey={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? ''}
            isProduction={process.env.MIDTRANS_IS_PRODUCTION === 'true'}
          />

          {/* Trust signals */}
          <div className="flex items-center justify-center gap-5 text-[12px] text-faint">
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1l1.5 4.5H14l-3.75 2.75L11.7 13 8 10.5 4.3 13l1.45-4.75L2 5.5h4.5z"/></svg>
              Pembayaran aman
            </span>
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="14" height="10" rx="1.5"/><path d="M1 6.5h14"/></svg>
              via Midtrans
            </span>
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1a5 5 0 0 1 5 5v1h1.5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-7A.5.5 0 0 1 2.5 7H4V6a4 4 0 0 1 4-4z"/></svg>
              SSL terenkripsi
            </span>
          </div>

          <p className="text-center text-[12px] text-faint">
            Tidak ada kontrak. Batalkan kapan saja.
          </p>
        </div>
      </main>
    </div>
  )
}
