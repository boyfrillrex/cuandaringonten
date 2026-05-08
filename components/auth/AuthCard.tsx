import Link from 'next/link'

interface AuthCardProps {
  title: string
  children: React.ReactNode
}

export default function AuthCard({ title, children }: AuthCardProps) {
  return (
    <div className="min-h-screen bg-ink grid-bg flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-[440px] mx-auto">
        {/* Back link */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] text-mute hover:text-white transition-colors group"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 3L5 8l5 5"/>
            </svg>
            Kembali ke beranda
          </Link>
        </div>

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="relative inline-grid place-items-center w-8 h-8 rounded-md bg-blue/15 ring-1 ring-blue/40">
              <span className="font-mono text-blue-soft text-[13px] font-semibold tracking-tight">$_</span>
            </span>
            <span className="font-semibold tracking-tightish text-[18px] lowercase">
              <span className="text-white">cuandari</span>
              <span className="text-orange">ngonten</span>
            </span>
          </Link>
        </div>

        {/* Card */}
        <div className="bg-panel rounded-2xl ring-1 ring-white/[0.06] p-8">
          <h1 className="text-[22px] font-bold text-white tracking-tightish mb-6">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  )
}
