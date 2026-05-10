import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ROUTES } from '../constants'
import { ThemeToggle } from '../components/ThemeToggle'

export function AuthLayout({ children, subtitle }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-brand-50 via-white to-surface-100 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950">
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-600/10" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-500/10" />
      <header className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12">
        <Link to={ROUTES.home} className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Mess<span className="text-brand-600">Insight</span>
        </Link>
        <ThemeToggle />
      </header>
      <main className="relative z-10 mx-auto flex max-w-lg flex-col justify-center px-4 pb-16 pt-4 md:max-w-xl md:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-3xl border border-white/60 bg-white/70 p-8 shadow-soft backdrop-blur-xl dark:border-surface-800 dark:bg-surface-900/70"
        >
          {subtitle ? (
            <p className="mb-6 text-center text-sm text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          ) : null}
          {children}
        </motion.div>
      </main>
    </div>
  )
}
