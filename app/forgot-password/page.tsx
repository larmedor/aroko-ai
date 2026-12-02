'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getSupabaseClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [pending, setPending] = useState(false)

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8">
        <h1 className="text-2xl font-bold mb-2">Reset your password</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Enter your email to receive a password reset link.
        </p>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault()
            setPending(true)
            try {
              const supabase = getSupabaseClient()
              const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
              })
              if (error) throw error
              toast.success('If the account exists, a reset link has been sent.')
            } catch (error) {
              toast.error(error instanceof Error ? error.message : 'Failed to send reset email')
            } finally {
              setPending(false)
            }
          }}
        >
          <Input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? 'Sending...' : 'Send reset link'}
          </Button>
        </form>
        <Link href="/login" className="mt-6 block text-center text-sm text-muted-foreground hover:text-foreground">
          Back to sign in
        </Link>
      </div>
    </div>
  )
}
