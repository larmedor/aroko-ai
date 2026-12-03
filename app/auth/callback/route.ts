import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getSupabasePublishableKey, getSupabaseUrl } from '@/lib/supabase/env'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const next = request.nextUrl.searchParams.get('next')
  const redirectPath = next?.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'

  if (code) {
    const supabaseUrl = getSupabaseUrl()
    const supabaseKey = getSupabasePublishableKey()

    if (supabaseUrl && supabaseKey) {
      const cookieStore = await cookies()
      const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          },
        },
      })

      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) {
        return NextResponse.redirect(new URL(redirectPath, request.url))
      }
    }
  }

  return NextResponse.redirect(new URL('/login?authError=callback', request.url))
}
