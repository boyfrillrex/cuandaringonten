'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import AuthCard from '@/components/auth/AuthCard'
import InputField from '@/components/auth/InputField'
import SubmitButton from '@/components/auth/SubmitButton'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) { setError('Email wajib diisi.'); return }
    setError(null)
    setLoading(true)

    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin}/auth/callback?type=recovery`,
      })

      if (authError) {
        setError('Koneksi bermasalah. Coba lagi.')
        return
      }

      setSuccess(true)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <AuthCard title="Cek email kamu">
        <div className="rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/25 px-5 py-4 mb-6">
          <p className="text-[14.5px] text-emerald-300 leading-[1.65]">
            Link reset password sudah dikirim ke <span className="font-semibold text-white">{email}</span>.
            Link valid selama 1 jam.
          </p>
        </div>
        <Link
          href="/login"
          className="block text-center text-[13.5px] text-blue-soft hover:text-blue transition-colors"
        >
          ← Kembali ke halaman masuk
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Reset password">
      <p className="text-[14px] text-mute mb-6 leading-[1.6]">
        Masukkan email kamu. Kami akan kirim link untuk reset password.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-lg bg-red-500/10 ring-1 ring-red-500/30 px-4 py-3 text-[13.5px] text-red-300">
            {error}
          </div>
        )}

        <InputField
          label="Email"
          id="email"
          type="email"
          placeholder="kamu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <SubmitButton loading={loading} label="Kirim Link Reset →" />
      </form>

      <p className="mt-6 text-center text-[13.5px] text-mute">
        Ingat password?{' '}
        <Link href="/login" className="text-blue-soft hover:text-blue transition-colors font-medium">
          Masuk
        </Link>
      </p>
    </AuthCard>
  )
}
