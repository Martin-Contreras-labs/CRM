'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError(null)
    const res = await fetch('/api/users/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
    }).catch(() => null)
    setBusy(false)
    if (!res) return setError('No hay conexión con el servidor. Revisa tu internet y vuelve a intentar.')
    if (!res.ok) return setError('El correo o la contraseña no coinciden.')
    router.replace('/')
    router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      <Field label="Correo" name="email" type="email" autoComplete="username" invalid={Boolean(error)} />
      <Field label="Contraseña" name="password" type="password" autoComplete="current-password" invalid={Boolean(error)} />
      {error && (
        <p id="login-error" role="alert" className="rounded-md bg-amber-wash px-3 py-2 text-sm text-amber">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-md bg-sprout-deep px-4 py-2.5 font-bold text-white transition-colors duration-150 hover:bg-sprout-deeper disabled:opacity-60"
      >
        {busy ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  )
}

function Field(props: { label: string; name: string; type: string; autoComplete: string; invalid: boolean }) {
  return (
    <label className="block">
      <span className="text-sm font-bold">{props.label}</span>
      <input
        required
        name={props.name}
        type={props.type}
        autoComplete={props.autoComplete}
        aria-invalid={props.invalid || undefined}
        aria-describedby={props.invalid ? 'login-error' : undefined}
        className="mt-1.5 block w-full rounded-md border border-line bg-paper px-3 py-2 outline-none focus:border-sprout-deep aria-invalid:border-amber"
      />
    </label>
  )
}
