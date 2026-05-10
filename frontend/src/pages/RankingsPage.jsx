import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { PageTransition } from '../components/PageTransition'
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import { Table, THead, TBody, Tr, Th, Td } from '../components/ui/Table'
import * as messApi from '../api/mess.api'
import { getErrorMessage } from '../utils/errorMessage'

export function RankingsPage() {
  const [payload, setPayload] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await messApi.getRankedMesses()
        if (!cancelled) setPayload(data)
      } catch (e) {
        if (!cancelled) toast.error(getErrorMessage(e, 'Could not load rankings'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const voting = payload?.status === 'VOTING'

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Rankings
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            GET /api/mess/getRankedMess — backend time-gates public rankings until two days before
            month end.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
            <CardDescription>{payload?.message}</CardDescription>
          </CardHeader>
          {loading ? (
            <Skeleton className="h-12 w-full" />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={voting ? 'warning' : 'success'}>
                {payload?.status || 'UNKNOWN'}
              </Badge>
              {voting ? (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Keep submitting feedback—leaderboard unlocks automatically in the final days of the
                  month.
                </p>
              ) : null}
            </div>
          )}
        </Card>

        {!loading && !voting && payload?.messes?.length ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Table>
              <THead>
                <tr className="bg-surface-100/80 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-surface-900 dark:text-slate-400">
                  <Th>#</Th>
                  <Th>Mess</Th>
                  <Th>Rank score</Th>
                  <Th>Avg rating</Th>
                  <Th>Reviews</Th>
                </tr>
              </THead>
              <TBody>
                {payload.messes.map((m, idx) => (
                  <Tr key={m.id || m._id}>
                    <Td className="font-medium">{idx + 1}</Td>
                    <Td>
                      <div className="font-medium text-slate-900 dark:text-white">{m.name}</div>
                      <p className="mt-1 max-w-xl text-xs text-slate-500">{m.summary}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-500">
                        {m.topPros?.length ? (
                          <span>Pros: {m.topPros.join(', ')}</span>
                        ) : null}
                        {m.topCons?.length ? (
                          <span>Cons: {m.topCons.join(', ')}</span>
                        ) : null}
                      </div>
                    </Td>
                    <Td>{m.rankScore}</Td>
                    <Td>{m.averageRating}</Td>
                    <Td>{m.totalReviews}</Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </motion.div>
        ) : null}
      </div>
    </PageTransition>
  )
}
