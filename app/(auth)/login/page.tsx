'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, Suspense } from 'react'
import { createClient } from '@/lib/supabase/client'
import AuthCard from '@/components/auth/AuthCard'
import InputField from '@/components/auth/InputField'
import SubmitButton from '@/components/auth/SubmitButton'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') ?? '/dashboard'
  const urlError = searchParams.get('error')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(
    urlError === 'link_expired' ? 'Link verifikasi sudah kadaluarsa. Coba login atau daftar ulang.' : null
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

      if (authError) {
        if (authError.message.includes('Invalid login credentials')) {
          setError('Email atau password salah.')
        } else if (authError.message.includes('Email not confirmed')) {
          setError('Email belum diverifikasi. Cek inbox kamu.')
        } else {
          setError('Koneksi bermasalah. Coba lagi.')
        }
        return
      }

      router.push(redirectTo)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard title="Masuk ke akun kamu">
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

        <InputField
          label="Password"
          id="password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-[13px] text-blue-soft hover:text-blue transition-colors"
          >
            Lupa password?
          </Link>
        </div>

        <SubmitButton loading={loading} label="Masuk →" />
      </form>

      <p className="mt-6 text-center text-[13.5px] text-mute">
        Belum punya akun?{' '}
        <Link href="/register" className="text-blue-soft hover:text-blue transition-colors font-medium">
          Daftar sekarang
        </Link>
      </p>
    </AuthCard>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
