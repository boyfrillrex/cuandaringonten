import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import Sidebar from '@/components/dashboard/Sidebar'
import type { Subscription } from '@/types/database'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const isExpired =
    subscription?.payment_status === 'expired' ||
    (subscription?.period_end && new Date(subscription.period_end) < new Date() && subscription.plan !== 'coba_dulu')

  return (
    <div className="min-h-screen bg-ink text-white">
      <Sidebar userEmail={user.email ?? ''} subscription={subscription as Subscription | null} />

      {/* Content area */}
      <div className="lg:ml-[220px] pt-[56px] lg:pt-0 min-h-screen flex flex-col">
        {/* Expired subscription banner */}
        {isExpired && (
          <div className="bg-orange/10 border-b border-orange/20 px-4 py-2.5 text-center">
            <p className="text-[13px] text-orange">
              Paket kamu sudah berakhir.{' '}
              <a href="/pricing" className="font-semibold underline underline-offset-2 hover:text-orange-hov transition-colors">
                Perpanjang sekarang →
              </a>
            </p>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
