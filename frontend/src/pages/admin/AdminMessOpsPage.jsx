import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Modal } from '../../components/ui/Modal'
import { Card, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card'
import { Table, THead, TBody, Tr, Th, Td } from '../../components/ui/Table'
import { Skeleton } from '../../components/ui/Skeleton'
import * as messApi from '../../api/mess.api'
import * as adminApi from '../../api/admin.api'
import { getErrorMessage } from '../../utils/errorMessage'
import customSwal from '../../utils/swal'

export function AdminMessOpsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', description: '' ,totalSeats: 0})
  const [saving, setSaving] = useState(false)
  const [allocateOpen, setAllocateOpen] = useState(false)
  const [deleting, setDeleting] = useState(null)

  async function load() {
    setLoading(true)
    try {
      const { data } = await messApi.getAllMesses()
      setRows(data.data || [])
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not load messes'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function addMess(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await messApi.addMess({
        name: form.name.trim(),
        description: form.description.trim(),
        totalSeats:form.totalSeats
      })
      toast.success('Mess created')
      setForm({ name: '', description: '' , totalSeats:0})
      await load()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not create mess'))
    } finally {
      setSaving(false)
    }
  }

  async function removeMess(id) {

  const result = await customSwal.fire({
    title: "Delete This Mess?",
    text: "This action cannot be undone. Your Mess will be deleted",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  setDeleting(id);

  try {

    await messApi.deleteMess(id);

    toast.success("Mess deleted");

    await load();

  } catch (err) {

    toast.error(getErrorMessage(err, "Delete failed"));

  } finally {

    setDeleting(null);
  }
}
  async function runAllocation() {
    try {
      await adminApi.allocateAllMess()
      toast.success('Allocation routine finished')
      setAllocateOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Allocation failed'))
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Mess operations
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            POST /api/mess/addmess · DELETE /api/mess/deletemess/:id · GET /api/admin/allocateAllMess
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={() => setAllocateOpen(true)}>
          Run allocation
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add mess</CardTitle>
          <CardDescription>Requires admin privileges (enforced server-side).</CardDescription>
        </CardHeader>
        <form onSubmit={addMess} className="grid gap-4 md:grid-cols-2">
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <div className="md:col-span-2">
            <Textarea
              label="Description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </div>
          <Input
            label="Total Seats"
            value={form.totalSeats}
            onChange={(e) => setForm((f) => ({ ...f, totalSeats: e.target.value }))}
            required
          />
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Create mess'}
          </Button>
        </form>
      </Card>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Table>
          <THead>
            <tr className="bg-surface-100/80 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-surface-900 dark:text-slate-400">
              <Th>Name</Th>
              <Th>Description</Th>
              <Th>ID</Th>
              <Th />
            </tr>
          </THead>
          <TBody>
            {rows.map((m) => (
              <Tr key={m._id}>
                <Td className="font-medium">{m.name}</Td>
                <Td className="max-w-md truncate">{m.description}</Td>
                <Td className="font-mono text-xs">{m._id}</Td>
                <Td>
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    disabled={deleting === m._id}
                    onClick={() => removeMess(m._id)}
                  >
                    Delete
                  </Button>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}

      <Modal
        open={allocateOpen}
        onClose={() => setAllocateOpen(false)}
        title="Allocate from registrations?"
        description="Runs the sequential allocator over Registration documents (see backend)."
        footer={
          <>
            <Button variant="secondary" type="button" onClick={() => setAllocateOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={runAllocation}>
              Run now
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Ensure registrations exist and mess capacity is configured. This operation is synchronous on
          the server.
        </p>
      </Modal>
    </div>
  )
}
