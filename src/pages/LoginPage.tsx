import { useState } from 'react'
import type { FormEvent } from 'react'
import { Sparkles } from 'lucide-react'
import Button from '../components/ui/Button'
import { supabase } from '../lib/supabase'

const inputClass =
  'mt-2 w-full rounded-xl border border-givie-light-blue bg-white px-4 py-3 text-sm text-givie-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    // สำเร็จ: AuthGate จะสลับไปหน้าแอปเองเมื่อ session เปลี่ยน
    if (signInError) setError('Email or password isn’t right. Please try again.')
    setBusy(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex items-center gap-2">
          <Sparkles className="text-givie-blue" size={28} />
          <div>
            <p className="text-2xl font-bold text-givie-navy">Givie</p>
            <p className="text-xs text-givie-muted">Your little giveaway space</p>
          </div>
        </div>

        <label htmlFor="login-email" className="text-sm font-medium text-givie-navy">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />

        <label
          htmlFor="login-password"
          className="mt-4 block text-sm font-medium text-givie-navy"
        >
          Password
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-givie-navy">
            ⚠️ {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={busy} className="mt-6 w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </div>
  )
}

export default LoginPage