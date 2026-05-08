'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen bg-ink grid-bg flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center gap-2.5 mb-8">
          <span className="relative inline-grid place-items-center w-8 h-8 rounded-md bg-blue/15 ring-1 ring-blue/40">
            <span className="font-mono text-blue-soft text-[13px] font-semibold tracking-tight">$_</span>
          </span>
          <span className="font-semibold tracking-tightish text-[18px] lowercase">
            <span className="text-white">cuandari</span>
            <span className="text-orange">ngonten</span>
          </span>
        </div>
        <h1 className="text-white text-[28px] font-bold tracking-tightish mb-3">Terjadi Kesalahan</h1>
        <p className="text-mute text-[15px] leading-[1.6] mb-8">
          Coba refresh halaman, atau kembali ke dashboard.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="px-5 py-2.5 rounded-lg bg-blue/10 ring-1 ring-blue/30 text-blue-soft text-[14px] font-medium hover:bg-blue/20 transition-colors"
          >
            Refresh Halaman
          </button>
          <a
            href="/dashboard"
            className="px-5 py-2.5 rounded-lg bg-white/[0.06] ring-1 ring-white/10 text-slate-300 text-[14px] font-medium hover:bg-white/[0.1] transition-colors"
          >
            ← Dashboard
          </a>
        </div>
        {error.digest && (
          <p className="mt-6 font-mono text-[11px] text-faint">Error ID: {error.digest}</p>
        )}
      </div>
    </div>
  )
}
