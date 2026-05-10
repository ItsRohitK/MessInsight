import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { PageTransition } from '../components/PageTransition'
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/EmptyState'
import * as messApi from '../api/mess.api'
import { getErrorMessage } from '../utils/errorMessage'

export function MessBrowsePage() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await messApi.getAllMesses()
        if (!cancelled) setList(data.data || [])
      } catch (e) {
        if (!cancelled) toast.error(getErrorMessage(e, 'Could not load messes'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = list.filter(
    (m) =>
      m.name?.toLowerCase().includes(q.toLowerCase()) ||
      m.description?.toLowerCase().includes(q.toLowerCase())
  )

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
              Campus messes
            </h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              GET /api/mess/all — filter client-side for a fast search experience.
            </p>
          </div>
          <Input
            placeholder="Search by name or description…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="md:max-w-xs"
          />
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-36 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No messes to show"
            description={
              q
                ? 'Try a different search query.'
                : 'Ask an admin to add messes via /api/mess/addmess.'
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((m, i) => (
              <motion.div
                key={m._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle>{m.name}</CardTitle>
                    <CardDescription className="line-clamp-3">{m.description}</CardDescription>
                  </CardHeader>
                  <p className="text-xs text-slate-400">ID: {m._id}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  )
}
