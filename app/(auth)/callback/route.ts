import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { sendWelcomeEmail } from '@/lib/email'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const type = searchParams.get('type')
  void searchParams.get('next')

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )

    const { data: sessionData, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      if (type === 'recovery') {
        return NextResponse.redirect(`${origin}/reset-password`)
      }

      // Send welcome email on first sign-in (email confirmation flow)
      if (sessionData?.user && type !== 'recovery') {
        const u = sessionData.user
        // Only send on first login (created_at ≈ confirmed_at means brand new user)
        const createdAt = u.created_at ? new Date(u.created_at).getTime() : 0
        const confirmedAt = u.email_confirmed_at ? new Date(u.email_confirmed_at).getTime() : 0
        const isNewUser = Math.abs(confirmedAt - createdAt) < 60_000 // within 1 minute

        if (isNewUser && u.email) {
          const name = u.user_metadata?.full_name ?? u.email.split('@')[0]
          // Fire-and-forget — don't block redirect
          void sendWelcomeEmail({ to: u.email, name })
        }
      }

      return NextResponse.redirect(`${origin}/pricing?welcome=1`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=link_expired`)
}
