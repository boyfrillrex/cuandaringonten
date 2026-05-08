'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function ProfileActions() {
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)
  const [sendingReset, setSendingReset] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  async function handlePasswordReset() {
    setSendingReset(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user?.email) {
      await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
      })
    }
    setSendingReset(false)
    setResetSent(true)
  }

  return (
    <div className="rounded-xl bg-panel/80 ring-1 ring-white/[0.06] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-white/[0.06]">
        <h2 className="text-[13px] font-semibold text-slate-300 uppercase tracking-wide">Tindakan</h2>
      </div>
      <div className="divide-y divide-white/[0.04]">
        {/* Password reset */}
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-[13.5px] text-slate-200">Ganti Password</p>
            {resetSent && (
              <p className="text-[12px] text-emerald-300 mt-0.5">Link reset sudah dikirim ke email kamu.</p>
            )}
          </div>
          <button
            onClick={handlePasswordReset}
            disabled={sendingReset || resetSent}
            className="text-[13px] text-blue-soft hover:text-blue transition-colors disabled:opacity-50 shrink-0"
          >
            {sendingReset ? 'Mengirim...' : resetSent ? 'Terkirim ✓' : 'Kirim link reset'}
          </button>
        </div>

        {/* Logout */}
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <p className="text-[13.5px] text-slate-200">Keluar dari akun</p>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="text-[13px] text-red-400/70 hover:text-red-400 transition-colors disabled:opacity-50 shrink-0"
          >
            {loggingOut ? 'Keluar...' : 'Keluar'}
          </button>
        </div>
      </div>
    </div>
  )
}
