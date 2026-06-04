import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { login, clearError, getRedirectPath } from '@/store/authSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DEMO_CREDENTIALS, DEMO_HINT } from '@/mocks/credentials'
import type { PortalType } from '@/mocks/mockAuth'

interface PortalLoginFormProps {
  portal: PortalType
  title: string
  subtitle: string
  registerLink?: string
  defaultEmail?: string
  defaultPassword?: string
}

export function PortalLoginForm({
  portal,
  title,
  subtitle,
  registerLink,
  defaultEmail = '',
  defaultPassword = '',
}: PortalLoginFormProps) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading, error } = useAppSelector((s) => s.auth)

  const cred =
    portal === 'admin'
      ? DEMO_CREDENTIALS.admin
      : portal === 'meter_reader'
        ? DEMO_CREDENTIALS.meterReader
        : DEMO_CREDENTIALS.consumer

  const [email, setEmail] = useState(defaultEmail || cred.email)
  const [password, setPassword] = useState(defaultPassword || cred.password)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    dispatch(clearError())
    const result = await dispatch(login({ email, password, portal }))
    if (login.fulfilled.match(result)) {
      navigate(getRedirectPath(result.payload.user.role), { replace: true })
    }
  }

  return (
    <div className="w-full max-w-md">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>

      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <p className="font-semibold">Demo login (frontend only)</p>
        <p className="mt-1 font-mono">
          {cred.email} / {cred.password}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">Email</label>
          <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">Password</label>
          <Input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
          Sign in
        </Button>
      </form>

      {registerLink && (
        <p className="mt-6 text-center text-sm text-slate-500">
          New consumer?{' '}
          <Link to={registerLink} className="font-semibold text-sky-600 hover:underline">
            Create account
          </Link>
        </p>
      )}

      <p className="mt-4 text-center text-xs text-slate-400">{DEMO_HINT}</p>
      <p className="mt-2 text-center text-sm">
        <Link to="/" className="text-slate-500 hover:text-sky-600">
          ← Back to home
        </Link>
      </p>
    </div>
  )
}
