import Link from 'next/link'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Admin top bar */}
      <header className="fixed top-0 inset-x-0 z-40 flex items-center justify-between px-6 py-3.5 bg-panel/95 backdrop-blur border-b border-white/[0.06]">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="relative inline-grid place-items-center w-7 h-7 rounded-md bg-blue/15 ring-1 ring-blue/40">
              <span className="font-mono text-blue-soft text-[12px] font-semibold">$_</span>
            </span>
            <span className="font-semibold tracking-tightish text-[16px] lowercase">
              <span className="text-white">cuandari</span><span className="text-orange">ngonten</span>
            </span>
          </Link>
          <span className="text-[10.5px] font-bold tracking-wide px-2 py-0.5 rounded bg-red-500/15 text-red-400 ring-1 ring-red-500/30">
            ADMIN
          </span>
        </div>

        <nav className="flex items-center gap-4">
          <Link
            href="/admin/submissions"
            className="text-[13px] text-mute hover:text-white transition-colors"
          >
            Submissions
          </Link>
          <Link
            href="/dashboard"
            className="text-[13px] text-mute hover:text-white transition-colors"
          >
            &larr; Dashboard
          </Link>
        </nav>
      </header>

      <main className="pt-[60px] px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto">
        {children}
      </main>
    </div>
  )
}
