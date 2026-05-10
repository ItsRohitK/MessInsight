import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ROUTES } from '../constants'
import { Button } from '../components/ui/Button'
import { ThemeToggle } from '../components/ThemeToggle'
import { useAuthStore } from '../stores/authStore'

export function LandingPage() {
  const user = useAuthStore((s) => s.user)
  const initialized = useAuthStore((s) => s.initialized)

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-white via-surface-50 to-brand-50 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-200/50 via-transparent to-transparent dark:from-brand-900/20" />
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Mess<span className="text-brand-600">Insight</span>
        </span>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {initialized && user ? (
            <Link to={ROUTES.app}>
              <Button size="sm">Open app</Button>
            </Link>
          ) : (
            <>
              <Link to={ROUTES.login}>
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to={ROUTES.register}>
                <Button size="sm">Create account</Button>
              </Link>
            </>
          )}
        </div>
      </header>
      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-12 md:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl"
        >
          <p className="text-sm font-medium uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Campus dining intelligence
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-slate-900 dark:text-white md:text-5xl">
            Choose your mess. Share feedback. See transparent rankings.
          </h1>
          <p className="mt-6 text-lg text-slate-600 dark:text-slate-400">
            MessInsight connects students and administrators with preference-based allocation,
            monthly reviews, and Bayesian-ranked mess performance—without guesswork.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to={ROUTES.register}>
              <Button size="lg">Get started</Button>
            </Link>
            <Link to={ROUTES.login}>
              <Button variant="secondary" size="lg">
                I already have an account
              </Button>
            </Link>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.45 }}
          className="mt-20 grid gap-6 md:grid-cols-3"
        >
          {[
            {
              title: 'Smart allocation',
              body: 'Submit ordered preferences; admins can batch-allocate from registrations.',
            },
            {
              title: 'Feedback windows',
              body: 'Reviews are tied to your monthly mess selection with fair date rules.',
            },
            {
              title: 'Rankings you can trust',
              body: 'Bayesian scores and AI-assisted monthly summaries surface real signal.',
            },
          ].map((c) => (
            <div
              key={c.title}
              className="rounded-2xl border border-surface-200 bg-white/80 p-6 shadow-sm dark:border-surface-800 dark:bg-surface-900/80"
            >
              <h3 className="font-display font-semibold text-slate-900 dark:text-white">
                {c.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{c.body}</p>
            </div>
          ))}
        </motion.div>
      </main>
    </div>
  )
}
