import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'cuandaringonten',
    template: '%s — cuandaringonten',
  },
  description:
    'cuandaringonten generate CCGD kamu: niche, script, tools, action plan, dan roadmap monetisasi — semuanya dalam satu klik.',
  openGraph: {
    title: 'cuandaringonten — Dari Nol ke Channel Aktif Dalam Satu Dokumen',
    description:
      'cuandaringonten generate CCGD kamu: niche, script, tools, action plan, dan roadmap monetisasi — semuanya dalam satu klik.',
    type: 'website',
    locale: 'id_ID',
    siteName: 'cuandaringonten',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className="text-slate-100 min-h-screen overflow-x-hidden antialiased">
        {children}
        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: '#1E293B',
              border: '1px solid rgba(255,255,255,0.06)',
              color: '#f1f5f9',
            },
          }}
        />
      </body>
    </html>
  )
}
