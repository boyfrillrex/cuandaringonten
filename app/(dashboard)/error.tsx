'use client'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-12 h-12 rounded-xl bg-red-500/10 ring-1 ring-red-500/30 grid place-items-center mb-6">
        <svg viewBox="0 0 16 16" className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="8" r="7"/>
          <path d="M8 5v3M8 11h.01"/>
        </svg>
      </div>
      <h2 className="text-[17px] font-semibold text-white mb-2">Terjadi Kesalahan</h2>
      <p className="text-[14px] text-mute max-w-sm mb-6">
        Halaman ini mengalami error. Coba refresh atau kembali ke dashboard.
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="px-5 py-2 rounded-lg text-[13.5px] font-medium bg-blue/10 text-blue-soft ring-1 ring-blue/30 hover:bg-blue/20 transition-colors"
        >
          Coba Lagi
        </button>
        <a
          href="/dashboard"
          className="px-5 py-2 rounded-lg text-[13.5px] font-medium bg-white/[0.05] text-slate-300 ring-1 ring-white/10 hover:bg-white/[0.09] transition-colors"
        >
          ← Dashboard
        </a>
      </div>
      {error.digest && (
        <p className="mt-6 font-mono text-[11px] text-faint">ID: {error.digest}</p>
      )}
    </div>
  )
}
