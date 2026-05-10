import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ROUTES, PASSWORD_HINT } from '../constants'
import { AuthLayout } from '../layouts/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useAuthStore } from '../stores/authStore'
import { getErrorMessage } from '../utils/errorMessage'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((s) => s.login)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    identifier: '',
    password: '',
  })

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    const trimmed = form.identifier.trim()
    const isEmail = trimmed.includes('@')
    const payload = {
      password: form.password,
      ...(isEmail ? { email: trimmed } : { roll: trimmed }),
    }
    try {
      await login(payload)
      toast.success('Welcome back')
      const redirectTo = location.state?.from?.pathname || ROUTES.app
      navigate(redirectTo, { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err, 'Login failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout subtitle="Sign in with your roll number or institute email.">
      <h1 className="mb-6 text-center font-display text-2xl font-bold text-slate-900 dark:text-white">
        Sign in
      </h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Roll number or email"
          name="identifier"
          autoComplete="username"
          value={form.identifier}
          onChange={(e) => setForm((f) => ({ ...f, identifier: e.target.value }))}
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          required
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">{PASSWORD_HINT}</p>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Signing in…' : 'Continue'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        New here?{' '}
        <Link className="font-medium text-brand-600 hover:underline" to={ROUTES.register}>
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
