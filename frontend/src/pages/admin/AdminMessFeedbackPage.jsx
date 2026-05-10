import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card'
import { Skeleton } from '../../components/ui/Skeleton'
import * as adminApi from '../../api/admin.api'
import { getErrorMessage } from '../../utils/errorMessage'

export function AdminMessFeedbackPage() {
  const [month, setMonth] = useState('')
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const params = {}
      if (month.trim()) params.month = month.trim()
      const { data } = await adminApi.getMessWiseFeedbacks(params)
      setGroups(data.data || [])
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not load grouped feedback'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Mess-wise feedback
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          GET /api/admin/messWiseFeedBacks?month=
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <Input
          label="Month (optional)"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="max-w-xs"
        />
        <Button type="button" onClick={load}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <Card key={g.messId}>
              <CardHeader>
                <CardTitle>{g.messName}</CardTitle>
                <CardDescription>
                  {g.totalFeedbacks} feedbacks · Avg rating {g.avgRating}
                </CardDescription>
              </CardHeader>
              <ul className="space-y-2 text-sm">
                {g.feedbacks.map((f, idx) => (
                  <li
                    key={`${f.userId}-${idx}`}
                    className="rounded-xl border border-surface-200 bg-surface-50/80 px-3 py-2 dark:border-surface-800 dark:bg-surface-900/40"
                  >
                    <span className="font-medium text-slate-900 dark:text-white">{f.userName}</span>
                    <span className="text-slate-500"> · {f.month}</span>
                    <span className="ml-2 text-amber-700 dark:text-amber-300">★ {f.rating}</span>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{f.comment}</p>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
