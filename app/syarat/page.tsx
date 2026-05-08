import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Syarat & Ketentuan' }

export default function SyaratPage() {
  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center gap-2.5 mb-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="relative inline-grid place-items-center w-8 h-8 rounded-md bg-blue/15 ring-1 ring-blue/40">
              <span className="font-mono text-blue-soft text-[13px] font-semibold tracking-tight">$_</span>
            </span>
            <span className="font-semibold tracking-tightish text-[18px] lowercase">
              <span className="text-white">cuandari</span>
              <span className="text-orange">ngonten</span>
            </span>
          </Link>
        </div>
        <h1 className="text-white text-[28px] font-bold tracking-tightish mb-3">Syarat &amp; Ketentuan</h1>
        <p className="text-mute text-[15px] leading-[1.6] mb-8">
          Syarat dan ketentuan penggunaan Cuandaringonten. Coming soon.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue/10 ring-1 ring-blue/30 text-blue-soft text-[14px] font-medium hover:bg-blue/20 transition-colors"
        >
          ← Kembali
        </Link>
      </div>
    </div>
  )
}
