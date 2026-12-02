import { NextResponse } from 'next/server'
import { getSupabasePublishableKey, getSupabaseUrl } from '@/lib/supabase/env'

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    supabaseConfigured: Boolean(
      getSupabaseUrl() &&
      getSupabasePublishableKey() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ),
    aiConfigured: Boolean(
      process.env.GEMINI_API_KEY ||
      (process.env.WATSONX_API_KEY && process.env.WATSONX_PROJECT_ID)
    ),
  })
}
