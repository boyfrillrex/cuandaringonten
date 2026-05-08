import type { Metadata } from 'next'
import AdminSubmissions from '@/components/admin/AdminSubmissions'

export const metadata: Metadata = { title: 'Admin — Submissions' }

export default function AdminSubmissionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Partner Submissions</h1>
        <p className="text-[13px] text-mute mt-1">Review dan approve/reject video yang disubmit user.</p>
      </div>
      <AdminSubmissions />
    </div>
  )
}
