import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { PageTransition } from '../components/PageTransition'
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/EmptyState'
import { Skeleton } from '../components/ui/Skeleton'
import * as messApi from '../api/mess.api'
import { getErrorMessage } from '../utils/errorMessage'

export function PreferencesPage() {
  const [messes, setMesses] = useState([])
  const [order, setOrder] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await messApi.getAllMesses()
        if (!cancelled) setMesses(data.data || [])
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

  function toggle(id) {
    setOrder((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      return [...prev, id]
    })
  }

  function move(idx, dir) {
    setOrder((prev) => {
      const next = [...prev]
      const j = idx + dir
      if (j < 0 || j >= next.length) return prev
      ;[next[idx], next[j]] = [next[j], next[idx]]
      return next
    })
  }

  async function submit() {
    if (order.length === 0) {
      toast.error('Pick at least one mess')
      return
    }
    setSaving(true)
    try {
      await messApi.registerMessPreferences({ preferences: order })
      toast.success('Preferences saved')
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not save'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Preference registration
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            POST /api/mess/registerMess with <code className="rounded bg-surface-100 px-1 dark:bg-surface-800">preferences: [messId…]</code> in priority order. Backend allows a single registration per user.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Build your ranked list</CardTitle>
            <CardDescription>
              Tap to include, then use arrows to rank highest preference at the top.
            </CardDescription>
          </CardHeader>
          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : messes.length === 0 ? (
            <EmptyState title="No messes yet" description="Admins must create messes first." />
          ) : (
            <div className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2">
                {messes.map((m) => {
                  const active = order.includes(m._id)
                  return (
                    <button
                      key={m._id}
                      type="button"
                      onClick={() => toggle(m._id)}
                      className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                        active
                          ? 'border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-950/40'
                          : 'border-surface-200 bg-white hover:border-brand-200 dark:border-surface-700 dark:bg-surface-900'
                      }`}
                    >
                      <span className="font-medium text-slate-900 dark:text-white">{m.name}</span>
                      <span className="mt-1 block text-xs text-slate-500 line-clamp-2">
                        {m.description}
                      </span>
                    </button>
                  )
                })}
              </div>

              {order.length > 0 ? (
                <div className="rounded-2xl border border-surface-200 bg-surface-50/80 p-4 dark:border-surface-800 dark:bg-surface-900/50">
                  <p className="text-xs font-semibold uppercase text-slate-500">Priority order</p>
                  <ol className="mt-3 space-y-2">
                    {order.map((id, idx) => {
                      const m = messes.find((x) => x._id === id)
                      return (
                        <li
                          key={id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-sm dark:bg-surface-950"
                        >
                          <span>
                            {idx + 1}. {m?.name || id}
                          </span>
                          <span className="flex gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => move(idx, -1)}
                            >
                              ↑
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => move(idx, 1)}
                            >
                              ↓
                            </Button>
                          </span>
                        </li>
                      )
                    })}
                  </ol>
                </div>
              ) : null}

              <Button type="button" className="w-full sm:w-auto" onClick={submit} disabled={saving}>
                {saving ? 'Saving…' : 'Submit preferences'}
              </Button>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  )
}
