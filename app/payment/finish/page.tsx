import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Status Pembayaran' }

const PLAN_LABELS: Record<string, string> = {
  coba_dulu: 'Coba Dulu',
  creator: 'Creator',
  pro: 'Pro',
  addon_script: 'Script Pack',
}

export default function PaymentFinishPage({
  searchParams,
}: {
  searchParams: { status?: string; plan?: string; order_id?: string }
}) {
  const status = searchParams.status ?? 'unknown'
  const plan = searchParams.plan ?? ''
  const orderId = searchParams.order_id ?? ''
  const planLabel = PLAN_LABELS[plan] ?? plan

  const isSuccess = status === 'success'
  const isPending = status === 'pending'

  return (
    <div className="min-h-screen bg-ink text-white flex flex-col">
      {/* Top bar */}
      <header className="border-b border-white/[0.06] px-6 py-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 w-fit">
          <span className="relative inline-grid place-items-center w-7 h-7 rounded-md bg-blue/15 ring-1 ring-blue/40">
            <span className="font-mono text-blue-soft text-[12px] font-semibold">$_</span>
          </span>
          <span className="font-semibold tracking-tightish text-[17px] lowercase">
            <span className="text-white">cuandari</span><span className="text-orange">ngonten</span>
          </span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md text-center space-y-6">
          {/* Icon */}
          <div className={`mx-auto w-16 h-16 grid place-items-center rounded-2xl ring-1 ${
            isSuccess
              ? 'bg-emerald-500/10 ring-emerald-500/30'
              : isPending
              ? 'bg-orange/10 ring-orange/30'
              : 'bg-red-500/10 ring-red-500/30'
          }`}>
            {isSuccess ? (
              <svg viewBox="0 0 24 24" className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            ) : isPending ? (
              <svg viewBox="0 0 24 24" className="w-8 h-8 text-orange" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 6v6l4 2"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M15 9l-6 6M9 9l6 6"/>
              </svg>
            )}
          </div>

          {/* Status text */}
          {isSuccess && (
            <div className="space-y-2">
              <h1 className="text-[26px] font-bold text-white tracking-tightish">Pembayaran berhasil!</h1>
              <p className="text-[15px] text-slate-300/90">
                Paket <span className="font-semibold text-white">{planLabel}</span> sudah aktif.
                Kamu sekarang bisa mulai generate CCGD.
              </p>
              {orderId && (
                <p className="text-[12px] text-faint font-mono">Order ID: {orderId}</p>
              )}
            </div>
          )}

          {isPending && (
            <div className="space-y-2">
              <h1 className="text-[26px] font-bold text-white tracking-tightish">Menunggu pembayaran</h1>
              <p className="text-[15px] text-mute leading-[1.6]">
                Pembayaran kamu sedang diproses. Paket akan aktif otomatis setelah konfirmasi diterima.
                Biasanya dalam beberapa menit.
              </p>
              {orderId && (
                <p className="text-[12px] text-faint font-mono">Order ID: {orderId}</p>
              )}
            </div>
          )}

          {!isSuccess && !isPending && (
            <div className="space-y-2">
              <h1 className="text-[26px] font-bold text-white tracking-tightish">Pembayaran dibatalkan</h1>
              <p className="text-[15px] text-mute">
                Tidak ada yang dicharge. Kamu bisa coba lagi kapan saja.
              </p>
            </div>
          )}

          {/* Info box */}
          {isPending && (
            <div className="rounded-xl bg-orange/[0.07] ring-1 ring-orange/25 px-5 py-4 text-left">
              <p className="text-[13.5px] text-orange font-medium">Cara konfirmasi pembayaran transfer</p>
              <p className="mt-1.5 text-[13px] text-mute leading-[1.6]">
                Jika kamu memilih transfer bank, selesaikan pembayaran sebelum expired.
                Paket aktif otomatis setelah bank mengkonfirmasi.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-2">
            {isSuccess && (
              <Link
                href="/generate"
                className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-[15px] font-semibold text-white bg-orange hover:bg-orange-hov ring-1 ring-orange/60 transition-colors"
              >
                <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v14M1 8h14"/></svg>
                Buat CCGD pertama
              </Link>
            )}
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-xl px-6 py-3 text-[14px] font-medium text-slate-300 bg-white/[0.05] ring-1 ring-white/[0.09] hover:bg-white/[0.09] transition-colors"
            >
              {isSuccess ? 'Ke Dashboard' : 'Kembali ke Dashboard'}
            </Link>
            {!isSuccess && (
              <Link
                href="/pricing"
                className="text-[13.5px] text-blue-soft hover:text-blue transition-colors"
              >
                Lihat paket lagi →
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
