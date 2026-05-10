import { useEffect, useState } from 'react'
import { PageTransition } from '../components/PageTransition'
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import * as messApi from '../api/mess.api'
import { getErrorMessage } from '../utils/errorMessage'

export function CurrentMessPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data: d } = await messApi.getCurrentMess()
        if (!cancelled) {
          setData(d)
          setError(null)
        }
      } catch (e) {
        if (!cancelled) {
          setData(null)
          setError(getErrorMessage(e, 'Unable to load assignment'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            My mess
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            GET /api/mess/current — requires a selection row for the active calendar month.
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Assignment</CardTitle>
            <CardDescription>Linked selection for the current month.</CardDescription>
          </CardHeader>
          {loading ? (
            <Skeleton className="h-24 w-full" />
          ) : data?.mess ? (
            <div className="space-y-2">
              <p className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                {data.mess}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="muted">Month {data.month}</Badge>
                {data.messId ? (
                  <Badge variant="default">Mess ID {String(data.messId)}</Badge>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="text-sm text-amber-800 dark:text-amber-200">{error}</p>
          )}
        </Card>
      </div>
    </PageTransition>
  )
}
