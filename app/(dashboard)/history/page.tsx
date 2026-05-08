import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import type { CCGD, Script } from '@/types/database'
import HistoryTabs from '@/components/dashboard/HistoryTabs'

export const metadata: Metadata = { title: 'Riwayat' }

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params = await searchParams
  const activeTab = params.tab === 'script' ? 'script' : 'ccgd'

  const [ccgdsRes, scriptsRes] = await Promise.all([
    supabase
      .from('ccgds')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_archived', false)
      .order('created_at', { ascending: false }),
    supabase
      .from('scripts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  const ccgds = (ccgdsRes.data ?? []) as CCGD[]
  const scripts = (scriptsRes.data ?? []) as Script[]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold text-white tracking-tightish">Riwayat</h1>
        <p className="mt-1 text-[14.5px] text-mute">Semua CCGD dan script yang pernah kamu buat.</p>
      </div>

      <HistoryTabs activeTab={activeTab} ccgds={ccgds} scripts={scripts} />
    </div>
  )
}
