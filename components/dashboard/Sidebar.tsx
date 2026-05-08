'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Subscription } from '@/types/database'

const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>
  )},
  { href: '/generate', label: 'Buat CCGD', icon: (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1v14M1 8h14"/></svg>
  )},
  { href: '/script', label: 'Script', icon: (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h12M2 6h8M2 9h10M2 12h6"/></svg>
  )},
  { href: '/history', label: 'Riwayat', icon: (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="7"/><path d="M8 4v4l3 2"/></svg>
  )},
  { href: '/partner', label: 'Partner', icon: (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1l2 4h4l-3 3 1 4-4-2.5L4 12l1-4L2 5h4z"/></svg>
  )},
  { href: '/pricing', label: 'Paket', icon: (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="7"/><path d="M8 4v8M5.5 6h4a1 1 0 010 2h-3a1 1 0 000 2h4"/></svg>
  )},
]

interface SidebarProps {
  userEmail: string
  subscription: Subscription | null
}

function QuotaItem({ label, value }: { label: string; value: number }) {
  const isUnlimited = value === -1
  const isEmpty = value === 0

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-faint text-[11px] font-mono">{label}:</span>
      <span className={`text-[11px] font-mono font-medium ${isUnlimited ? 'text-blue-soft' : isEmpty ? 'text-red-400' : 'text-slate-300'}`}>
        {isUnlimited ? '∞' : value}
        {isEmpty && !isUnlimited && <span className="ml-0.5 text-red-400">!</span>}
      </span>
    </div>
  )
}

export default function Sidebar({ userEmail, subscription }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const plan = subscription?.plan
  const planLabel = plan === 'coba_dulu' ? 'Coba Dulu' : plan === 'creator' ? 'Creator' : plan === 'pro' ? 'Pro' : null

  async function handleLogout() {
    setLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const NavContent = () => (
    <>
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/[0.06]">
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <span className="relative inline-grid place-items-center w-7 h-7 rounded-md bg-blue/15 ring-1 ring-blue/40">
            <span className="font-mono text-blue-soft text-[12px] font-semibold tracking-tight">$_</span>
          </span>
          <span className="font-semibold tracking-tightish text-[17px] lowercase">
            <span className="text-white">cuandari</span><span className="text-orange">ngonten</span>
          </span>
        </Link>
      </div>

      {/* Quota strip */}
      {subscription && (
        <div className="px-4 py-3 border-b border-white/[0.06] space-y-1">
          <QuotaItem label="CCGD" value={subscription.quota_generate_remaining} />
          <QuotaItem label="Script" value={subscription.quota_script_remaining} />
          <QuotaItem label="Revisi" value={subscription.quota_revise_remaining} />
        </div>
      )}

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href))
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-all ${
                isActive
                  ? 'bg-blue/10 text-blue-soft ring-1 ring-blue/20'
                  : 'text-mute hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {link.icon}
              {link.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-4 py-4 border-t border-white/[0.06] space-y-3">
        {planLabel && (
          <div className="flex items-center gap-2">
            <span className={`text-[10.5px] font-bold tracking-wide px-2 py-0.5 rounded ${
              plan === 'pro' ? 'bg-orange/15 text-orange ring-1 ring-orange/40' : 'bg-blue/10 text-blue-soft ring-1 ring-blue/30'
            }`}>
              {planLabel.toUpperCase()}
            </span>
          </div>
        )}
        <p className="text-faint text-[12px] truncate">{userEmail}</p>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full text-left text-[12.5px] text-red-400/70 hover:text-red-400 transition-colors disabled:opacity-50"
        >
          {loggingOut ? 'Keluar...' : 'Keluar'}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-[220px] bg-panel/95 border-r border-white/[0.06] z-40">
        <NavContent />
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4 py-3.5 bg-ink/95 backdrop-blur border-b border-white/[0.06]">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="relative inline-grid place-items-center w-7 h-7 rounded-md bg-blue/15 ring-1 ring-blue/40">
            <span className="font-mono text-blue-soft text-[12px] font-semibold">$_</span>
          </span>
          <span className="font-semibold tracking-tightish text-[16px] lowercase">
            <span className="text-white">cuandari</span><span className="text-orange">ngonten</span>
          </span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg bg-white/[0.06] ring-1 ring-white/10 text-slate-300"
          aria-label="Menu"
        >
          <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            {mobileOpen ? <><path d="M2 2l12 12M14 2L2 14"/></> : <><path d="M2 4h12M2 8h12M2 12h12"/></>}
          </svg>
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="lg:hidden flex flex-col fixed left-0 top-0 bottom-0 w-[260px] bg-panel z-50 shadow-2xl">
            <NavContent />
          </aside>
        </>
      )}
    </>
  )
}
