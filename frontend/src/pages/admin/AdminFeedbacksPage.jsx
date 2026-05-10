import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Table, THead, TBody, Tr, Th, Td } from '../../components/ui/Table'
import { Skeleton } from '../../components/ui/Skeleton'
import * as adminApi from '../../api/admin.api'
import * as feedbackApi from '../../api/feedback.api'
import { getErrorMessage } from '../../utils/errorMessage'
import customSwal from "../../utils/swal";
import Swal from 'sweetalert2'

export function AdminFeedbacksPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ month: '', messId: '' })
  const [confirmPurge, setConfirmPurge] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  async function load() {
    setLoading(true)
    try {
      const params = {}
      if (filters.month.trim()) params.month = filters.month.trim()
      if (filters.messId.trim()) params.messId = filters.messId.trim()
      const { data } = await adminApi.getAdminFeedbacks(params)
      setRows(data.data || [])
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not load feedbacks'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function removeOne(id) {
     const result = await customSwal.fire({
    title: "Delete This Feedback?",
    text: "This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;
    setDeletingId(id)
    try {
      await feedbackApi.deleteFeedback(id)
      toast.success('Feedback deleted')
      await load()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Delete failed'))
    } finally {
      setDeletingId(null)
    }
  }

  async function purgeOld() {
    try {
      const { data } = await feedbackApi.deleteOldFeedback()
      toast.success(data?.message || 'Old feedback removed')
      setConfirmPurge(false)
      await load()
    } catch (e) {
      toast.error(getErrorMessage(e, 'Purge failed'))
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Feedbacks
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          GET /api/admin/feedbacks?month=&messId=
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <Input
          label="Month (YYYY-MM)"
          value={filters.month}
          onChange={(e) => setFilters((f) => ({ ...f, month: e.target.value }))}
          placeholder="2026-05"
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
        <Button type="button" variant="danger" onClick={() => setConfirmPurge(true)}>
          Delete old feedback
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
              <Th>Rating</Th>
              <Th>Comment</Th>
              <Th />
            </tr>
          </THead>
          <TBody>
            {rows.map((fb) => (
              <Tr key={fb._id}>
                <Td>{fb.user?.name}</Td>
                <Td>{fb.mess?.name}</Td>
                <Td>{fb.month}</Td>
                <Td>{fb.rating}</Td>
                <Td className="max-w-xs truncate">{fb.comment}</Td>
                <Td>
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    disabled={deletingId === fb._id}
                    onClick={() => removeOne(fb._id)}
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
        open={confirmPurge}
        onClose={() => setConfirmPurge(false)}
        title="Delete historical feedback?"
        description="DELETE /api/feedback/delete-old removes feedback from months before the current month."
        footer={
          <>
            <Button variant="secondary" type="button" onClick={() => setConfirmPurge(false)}>
              Cancel
            </Button>
            <Button variant="danger" type="button" onClick={purgeOld}>
              Purge
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          This action cannot be undone. Current-month feedback stays intact.
        </p>
      </Modal>
    </div>
  )
}
