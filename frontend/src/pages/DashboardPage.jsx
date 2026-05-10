import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ROUTES } from '../constants'
import { PageTransition } from '../components/PageTransition'
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import { useAuthStore } from '../stores/authStore'
import * as messApi from '../api/mess.api'
export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const [current, setCurrent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await messApi.getCurrentMess()
        if (!cancelled) setCurrent(data)
      } catch {
        if (!cancelled) setCurrent(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const cards = [
    {
      title: 'Browse messes',
      desc: 'See every mess on campus and descriptions.',
      to: ROUTES.mess,
    },
    {
      title: 'Set preferences',
      desc: 'One-time ordered preference list for allocation.',
      to: ROUTES.preferences,
    },
    {
      title: 'Submit feedback',
      desc: 'Rate the mess you are assigned to this month.',
      to: ROUTES.feedback,
    },
    {
      title: 'Monthly rankings',
      desc: 'Voting phase vs published leaderboard.',
      to: ROUTES.rankings,
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Hello, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Your MessInsight command center—allocation, feedback, and rankings in one place.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="muted">{user?.role === 'admin' ? 'Admin' : 'Student'}</Badge>
            {user?.roll ? <Badge variant="default">Roll {user.roll}</Badge> : null}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>This month&apos;s assignment</CardTitle>
            <CardDescription>
              Pulled live from{' '}
              <code className="rounded bg-surface-100 px-1 dark:bg-surface-800">GET /api/mess/current</code>
            </CardDescription>
          </CardHeader>
          {loading ? (
            <Skeleton className="h-16 w-full" />
          ) : current?.mess ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Assigned mess</p>
                <p className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  {current.mess}
                </p>
                <p className="text-xs text-slate-500">Month: {current.month}</p>
              </div>
              <Link to={ROUTES.feedback}>
                <Badge variant="success">Give feedback</Badge>
              </Link>
            </motion.div>
          ) : (
            <p className="text-sm text-amber-800 dark:text-amber-200">
              No mess assigned for this month yet. Complete preferences or late registration when
              available.
            </p>
          )}
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={c.to}>
                <Card className="h-full transition hover:border-brand-300 dark:hover:border-brand-700">
                  <CardTitle className="text-base">{c.title}</CardTitle>
                  <CardDescription className="mt-2">{c.desc}</CardDescription>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </PageTransition>
  )
}
