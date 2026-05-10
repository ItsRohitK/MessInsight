import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Table, THead, TBody, Tr, Th, Td } from '../../components/ui/Table'
import { Skeleton } from '../../components/ui/Skeleton'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import * as adminApi from '../../api/admin.api'
import { getErrorMessage } from '../../utils/errorMessage'

export function AdminUsersPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await adminApi.getAllUsers()
        if (!cancelled) setRows(data.data || [])
      } catch (e) {
        if (!cancelled) toast.error(getErrorMessage(e, 'Could not load users'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = rows.filter(
    (u) =>
      u.name?.toLowerCase().includes(q.toLowerCase()) ||
      u.email?.toLowerCase().includes(q.toLowerCase()) ||
      u.roll?.toLowerCase().includes(q.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Users</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">GET /api/admin/users</p>
        </div>
        <Input
          placeholder="Search name, email, roll…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="md:max-w-sm"
        />
      </div>
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Table>
          <THead>
            <tr className="bg-surface-100/80 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-surface-900 dark:text-slate-400">
              <Th>Name</Th>
              <Th>Roll</Th>
              <Th>Email</Th>
              <Th>Role</Th>
            </tr>
          </THead>
          <TBody>
            {filtered.map((u) => (
              <Tr key={u._id}>
                <Td className="font-medium">{u.name}</Td>
                <Td>{u.roll}</Td>
                <Td>{u.email}</Td>
                <Td>
                  <Badge variant={u.role === 'admin' ? 'warning' : 'default'}>{u.role}</Badge>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  )
}
