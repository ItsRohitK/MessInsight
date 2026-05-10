import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Table, THead, TBody, Tr, Th, Td } from '../../components/ui/Table'
import { Skeleton } from '../../components/ui/Skeleton'
import { EmptyState } from '../../components/EmptyState'
import * as messApi from '../../api/mess.api'
import * as adminApi from '../../api/admin.api'
import { getErrorMessage } from '../../utils/errorMessage'

export function AdminMessUsersPage() {
  const [messes, setMesses] = useState([])
  const [messId, setMessId] = useState('')
  const [month, setMonth] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingMesses, setLoadingMesses] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await messApi.getAllMesses()
        if (!cancelled) {
          const list = data.data || []
          setMesses(list)
          if (list[0]?._id) setMessId(list[0]._id)
        }
      } catch (e) {
        if (!cancelled) toast.error(getErrorMessage(e, 'Could not load messes'))
      } finally {
        if (!cancelled) setLoadingMesses(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function load() {
    if (!messId) {
      toast.error('Pick a mess')
      return
    }
    setLoading(true)
    try {
      const params = {}
      if (month.trim()) params.month = month.trim()
      const { data } = await adminApi.getMessWiseUsers(messId, params)
      setRows(data.data || [])
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not load mess users'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Mess users
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          GET /api/admin/mess/:messId/users?month=
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full max-w-xs">
          <Select
            label="Mess"
            value={messId}
            onChange={(e) => setMessId(e.target.value)}
            disabled={loadingMesses}
          >
            <option value="">Select…</option>
            {messes.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </Select>
        </div>
        <Input
          label="Month (optional)"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          placeholder="2026-05"
          className="max-w-xs"
        />
        <Button type="button" onClick={load}>
          Load roster
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState title="No rows yet" description="Choose a mess and load the roster." />
      ) : (
        <Table>
          <THead>
            <tr className="bg-surface-100/80 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-surface-900 dark:text-slate-400">
              <Th>User</Th>
              <Th>Email</Th>
              <Th>Mess</Th>
              <Th>Month</Th>
            </tr>
          </THead>
          <TBody>
            {rows.map((s) => (
              <Tr key={s._id}>
                <Td>{s.user?.name}</Td>
                <Td>{s.user?.email}</Td>
                <Td>{s.mess?.name}</Td>
                <Td>{s.month}</Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  )
}
