import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { Table, THead, TBody, Tr, Th, Td } from '../../components/ui/Table'
import { Skeleton } from '../../components/ui/Skeleton'
import * as adminApi from '../../api/admin.api'
import { getErrorMessage } from '../../utils/errorMessage'

export function AdminSelectionsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ month: '', messId: '' })

  async function load() {
    setLoading(true)
    try {
      const params = {}
      if (filters.month.trim()) params.month = filters.month.trim()
      if (filters.messId.trim()) params.messId = filters.messId.trim()
      const { data } = await adminApi.getAdminSelections(params)
      setRows(data.data || [])
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not load selections'))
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
          Selections
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          GET /api/admin/selections?month=&messId=
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <Input
          label="Month (YYYY-MM)"
          value={filters.month}
          onChange={(e) => setFilters((f) => ({ ...f, month: e.target.value }))}
          className="max-w-xs"
        />
        <Input
          label="Mess ID"
          value={filters.messId}
          onChange={(e) => setFilters((f) => ({ ...f, messId: e.target.value }))}
          className="max-w-xs"
        />
        <Button type="button" onClick={load}>
          Apply filters
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <Table>
          <THead>
            <tr className="bg-surface-100/80 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-surface-900 dark:text-slate-400">
              <Th>User</Th>
              <Th>Mess</Th>
              <Th>Month</Th>
              <Th>Flags</Th>
            </tr>
          </THead>
          <TBody>
            {rows.map((s) => (
              <Tr key={s._id}>
                <Td>{s.user?.name}</Td>
                <Td>{s.mess?.name}</Td>
                <Td>{s.month}</Td>
                <Td className="space-x-2">
                  {s.isLate ? <Badge variant="warning">Late</Badge> : null}
                  {s.lateFeePaid ? <Badge variant="success">Paid</Badge> : null}
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  )
}
