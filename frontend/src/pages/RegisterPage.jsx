import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ROUTES, PASSWORD_HINT } from '../constants'
import { AuthLayout } from '../layouts/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useAuthStore } from '../stores/authStore'
import { getErrorMessage } from '../utils/errorMessage'

export function RegisterPage() {
  const navigate = useNavigate()
  const register = useAuthStore((s) => s.register)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    roll: '',
    email: '',
    password: '',
  })

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await register({
        name: form.name.trim(),
        roll: form.roll.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: 'student',
      })
      toast.success('Account created')
      navigate(ROUTES.app, { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout subtitle="Create your student profile. Admins are created in the database.">
      <h1 className="mb-6 text-center font-display text-2xl font-bold text-slate-900 dark:text-white">
        Register
      </h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Full name"
          name="name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />
        <Input
          label="Roll number"
          name="roll"
          value={form.roll}
          onChange={(e) => setForm((f) => ({ ...f, roll: e.target.value }))}
          required
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          required
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">{PASSWORD_HINT}</p>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Already registered?{' '}
        <Link className="font-medium text-brand-600 hover:underline" to={ROUTES.login}>
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
