'use client'

import { Eye, EyeOff } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError(null)
    const res = await fetch('/api/users/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: String(form.get('email') ?? '').trim(), password: form.get('password') }),
    }).catch(() => null)
    setBusy(false)
    if (!res) return setError('No hay conexión con el servidor. Revisa tu internet y vuelve a intentar.')
    if (!res.ok) return setError('El correo o la contraseña no coinciden. Revísalos y vuelve a intentar.')
    router.replace('/')
    router.refresh()
  }

  const invalid = Boolean(error)
  const inputClass =
    'block min-h-11 w-full rounded-md border border-line bg-paper px-3 py-2 outline-none transition-colors duration-150 focus:border-sprout-deep aria-invalid:border-amber'

  return (
    // any edit clears a previous error, so the warning never outlives the problem
    <form onSubmit={onSubmit} onChange={() => error && setError(null)} className="mt-8 space-y-5">
      <label className="block">
        <span className="text-sm font-bold">Correo</span>
        <input
          required
          name="email"
          type="email"
          autoComplete="username"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? 'login-error' : undefined}
          className={`mt-1.5 ${inputClass}`}
        />
      </label>
      <div>
        <label htmlFor="password" className="text-sm font-bold">
          Contraseña
        </label>
        <div className="relative mt-1.5">
          <input
            required
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? 'login-error' : undefined}
            className={`${inputClass} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-muted transition-colors duration-150 hover:text-ink"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>
      {error && (
        <p id="login-error" role="alert" className="rounded-md bg-amber-wash px-3 py-2 text-sm text-amber">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="min-h-11 w-full rounded-md bg-sprout-deep px-4 py-2.5 font-bold text-white transition-colors duration-150 hover:bg-sprout-deeper disabled:opacity-60"
      >
        {busy ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  )
}
