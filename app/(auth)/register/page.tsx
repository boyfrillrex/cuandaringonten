'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState, useEffect, Suspense } from 'react'
import { createClient } from '@/lib/supabase/client'
import AuthCard from '@/components/auth/AuthCard'
import InputField from '@/components/auth/InputField'
import SubmitButton from '@/components/auth/SubmitButton'

function RegisterForm() {
  const searchParams = useSearchParams()
  const plan = searchParams.get('plan')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; password?: string; general?: string }>({})

  useEffect(() => {
    if (plan) {
      try { sessionStorage.setItem('selected_plan', plan) } catch { /* ignore */ }
    }
  }, [plan])

  function validate() {
    const newErrors: typeof errors = {}
    if (!fullName.trim()) newErrors.fullName = 'Nama wajib diisi.'
    if (!email.trim()) newErrors.email = 'Email wajib diisi.'
    if (password.length < 8) newErrors.password = 'Password minimal 8 karakter.'
    if (!/\d/.test(password)) newErrors.password = 'Password harus mengandung minimal 1 angka.'
    return newErrors
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const newErrors = validate()
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return }
    setErrors({})
    setLoading(true)

    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin}/auth/callback`,
        },
      })

      if (authError) {
        if (authError.message.includes('already registered') || authError.message.includes('User already registered')) {
          setErrors({ email: 'Email ini sudah terdaftar. Coba masuk.' })
        } else if (authError.message.includes('Password')) {
          setErrors({ password: 'Password terlalu lemah.' })
        } else {
          setErrors({ general: 'Koneksi bermasalah. Coba lagi.' })
        }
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
            Link verifikasi sudah terkirim ke <span className="font-semibold text-white">{email}</span>.
            Klik link di email untuk mengaktifkan akun kamu.
          </p>
        </div>
        <p className="text-[13px] text-mute text-center">
          Tidak ada email?{' '}
          <button
            onClick={() => setSuccess(false)}
            className="text-blue-soft hover:text-blue transition-colors"
          >
            Coba lagi
          </button>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Buat akun baru">
      {plan && (
        <div className="mb-5 rounded-lg bg-blue/10 ring-1 ring-blue/30 px-4 py-2.5 flex items-center gap-2">
          <span className="text-[11px] text-blue-soft font-mono">PAKET DIPILIH</span>
          <span className="text-[13px] text-white font-semibold capitalize">{plan.replace('_', ' ')}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.general && (
          <div className="rounded-lg bg-red-500/10 ring-1 ring-red-500/30 px-4 py-3 text-[13.5px] text-red-300">
            {errors.general}
          </div>
        )}

        <InputField
          label="Nama Lengkap"
          id="fullName"
          type="text"
          placeholder="Nama kamu"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
          autoComplete="name"
          required
        />

        <InputField
          label="Email"
          id="email"
          type="email"
          placeholder="kamu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoComplete="email"
          required
        />

        <InputField
          label="Password"
          id="password"
          type="password"
          placeholder="Min. 8 karakter + 1 angka"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          autoComplete="new-password"
          required
        />

        <SubmitButton loading={loading} label="Daftar & Verifikasi Email →" />
      </form>

      <p className="mt-6 text-center text-[13.5px] text-mute">
        Sudah punya akun?{' '}
        <Link href="/login" className="text-blue-soft hover:text-blue transition-colors font-medium">
          Masuk
        </Link>
      </p>
    </AuthCard>
  )
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  )
}
