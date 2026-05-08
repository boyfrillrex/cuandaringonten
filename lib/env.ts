const required = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'ANTHROPIC_API_KEY',
  'MIDTRANS_SERVER_KEY',
  'NEXT_PUBLIC_MIDTRANS_CLIENT_KEY',
  'NEXT_PUBLIC_MIDTRANS_SNAP_URL',
  'RESEND_API_KEY',
  'ADMIN_EMAILS',
  'NEXT_PUBLIC_APP_URL',
]

required.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`Missing env var: ${key}`)
  }
})

export {}
