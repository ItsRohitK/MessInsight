import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ROUTES } from '../../constants'
import { Card, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card'
import { Skeleton } from '../../components/ui/Skeleton'
import * as adminApi from '../../api/admin.api'
import * as messApi from '../../api/mess.api'
import { getErrorMessage } from '../../utils/errorMessage'

export function AdminOverviewPage() {
  const [stats, setStats] = useState({ users: 0, feedbacks: 0, selections: 0, messes: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [u, f, s, m] = await Promise.all([
          adminApi.getAllUsers(),
          adminApi.getAdminFeedbacks(),
          adminApi.getAdminSelections(),
          messApi.getAllMesses(),
        ])
        if (cancelled) return
        setStats({
          users: u.data.count ?? u.data.data?.length ?? 0,
          feedbacks: f.data.count ?? f.data.data?.length ?? 0,
          selections: s.data.count ?? s.data.data?.length ?? 0,
          messes: m.data.count ?? m.data.data?.length ?? 0,
        })
      } catch (e) {
        if (!cancelled) toast.error(getErrorMessage(e, 'Could not load admin stats'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const tiles = [
    { label: 'Users', value: stats.users, to: ROUTES.adminUsers },
    { label: 'Feedbacks', value: stats.feedbacks, to: ROUTES.adminFeedbacks },
    { label: 'Selections', value: stats.selections, to: ROUTES.adminSelections },
    { label: 'Messes', value: stats.messes, to: ROUTES.adminMess },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Admin overview
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Live counts from the secured /api/admin/* endpoints.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t, i) => (
          <motion.div
            key={t.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link to={t.to}>
              <Card className="h-full transition hover:border-indigo-300 dark:hover:border-indigo-700">
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {t.label}
                  </CardTitle>
                  <CardDescription>
                    {loading ? <Skeleton className="h-8 w-16" /> : <span className="text-3xl font-semibold text-slate-900 dark:text-white">{t.value}</span>}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
