'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

declare global {
  interface Window {
    snap?: {
      pay: (token: string, options: {
        onSuccess: (result: { order_id: string }) => void
        onPending: (result: { order_id: string }) => void
        onError: (result: unknown) => void
        onClose: () => void
      }) => void
    }
  }
}

interface Props {
  plan: string
  planLabel?: string
  price: number
  clientKey: string
  isProduction: boolean
}

export default function CheckoutButton({ plan, price, clientKey, isProduction }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [snapReady, setSnapReady] = useState(false)

  // Load Midtrans Snap.js
  useEffect(() => {
    if (typeof window === 'undefined' || !clientKey) return
    const snapUrl = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js'

    const existing = document.querySelector(`script[src="${snapUrl}"]`)
    if (existing) { setSnapReady(true); return }

    const script = document.createElement('script')
    script.src = snapUrl
    script.setAttribute('data-client-key', clientKey)
    script.onload = () => setSnapReady(true)
    script.onerror = () => setError('Gagal memuat Midtrans. Refresh halaman.')
    document.head.appendChild(script)
  }, [clientKey, isProduction])

  async function handleCheckout() {
    if (loading) return
    setError(null)
    setLoading(true)

    try {
      // Get snap token from server
      const res = await fetch('/api/payment/create-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const json = await res.json()

      if (!res.ok) {
        setError(json.error ?? 'Gagal membuat transaksi. Coba lagi.')
        return
      }

      const { snap_token, order_id } = json.data

      if (!window.snap) {
        setError('Midtrans belum siap. Refresh halaman dan coba lagi.')
        return
      }

      window.snap.pay(snap_token, {
        onSuccess: () => {
          router.push(`/payment/finish?order_id=${order_id}&status=success&plan=${plan}`)
        },
        onPending: () => {
          router.push(`/payment/finish?order_id=${order_id}&status=pending&plan=${plan}`)
        },
        onError: () => {
          setError('Pembayaran gagal. Silakan coba lagi.')
          setLoading(false)
        },
        onClose: () => {
          setLoading(false)
        },
      })
    } catch {
      setError('Koneksi bermasalah. Coba lagi.')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-lg bg-red-500/10 ring-1 ring-red-500/30 px-4 py-3 text-[13.5px] text-red-300">
          {error}
        </div>
      )}

      <button
        onClick={handleCheckout}
        disabled={loading || !snapReady}
        className="w-full flex items-center justify-center gap-3 rounded-xl py-4 text-[15px] font-semibold transition-all ring-1 disabled:cursor-not-allowed enabled:btn-primary enabled:bg-orange enabled:text-white enabled:ring-orange/60 enabled:hover:bg-orange-hov disabled:bg-white/[0.04] disabled:text-mute disabled:ring-white/[0.08]"
      >
        {loading ? (
          <>
            <svg className="spin w-5 h-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Membuka halaman pembayaran…
          </>
        ) : !snapReady ? (
          <>
            <svg className="spin w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Memuat…
          </>
        ) : (
          <>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2"/>
              <path d="M2 10h20"/>
            </svg>
            Bayar {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price)}
          </>
        )}
      </button>

      {loading && (
        <p className="text-center text-[12.5px] text-faint">
          Jendela pembayaran Midtrans akan muncul. Jangan refresh halaman ini.
        </p>
      )}
    </div>
  )
}
