import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { PageTransition } from '../components/PageTransition'
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/EmptyState'
import { Table, THead, TBody, Tr, Th, Td } from '../components/ui/Table'
import * as messApi from '../api/mess.api'
import * as feedbackApi from '../api/feedback.api'
import { getErrorMessage } from '../utils/errorMessage'

export function FeedbackPage() {
  const [current, setCurrent] = useState(null)
  const [mine, setMine] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ rating: 5, comment: '' })
  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' })

  const messId = current?.messId

  const load = async () => {
    setLoading(true)
    try {
      const [curRes, myRes] = await Promise.allSettled([
        messApi.getCurrentMess(),
        feedbackApi.getMyFeedback(),
      ])
      if (curRes.status === 'fulfilled') setCurrent(curRes.value.data)
      else setCurrent(null)
      if (myRes.status === 'fulfilled') {
        setMine(myRes.value.data.data || [])
      } else {
        setMine([])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const todayHint = useMemo(() => {
    const d = new Date()
    return `Today is day ${d.getDate()} of the month. Backend allows feedback between the 15th and 2 days before month end (error text may say "20th"—code uses 15th).`
  }, [])

  async function submitFeedback(e) {
    e.preventDefault()
    if (!messId) {
      toast.error('No mess assignment for this month')
      return
    }
    setSubmitting(true)
    try {
      const { data } = await feedbackApi.addFeedback({
        messId,
        rating: Number(form.rating),
        comment: form.comment.trim(),
      })
      toast.success(data?.message || 'Feedback submitted')
      setForm({ rating: 5, comment: '' })
      await load()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit feedback'))
    } finally {
      setSubmitting(false)
    }
  }

  function openEdit(row) {
    setEditing(row)
    setEditForm({ rating: row.rating, comment: row.comment })
    setEditOpen(true)
  }

  async function saveEdit() {
    if (!editing?._id) return
    try {
      await feedbackApi.updateFeedback(editing._id, {
        rating: Number(editForm.rating),
        comment: editForm.comment.trim(),
      })
      toast.success('Feedback updated')
      setEditOpen(false)
      await load()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Update failed'))
    }
  }

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Feedback
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            POST /api/feedback/add — tied to your active mess selection and monthly window rules.
          </p>
          <p className="mt-2 text-xs text-slate-500">{todayHint}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Submit feedback</CardTitle>
            <CardDescription>
              Uses your current mess automatically (
              {current?.mess || 'none detected'}
              ).
            </CardDescription>
          </CardHeader>
          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <form onSubmit={submitFeedback} className="space-y-4">
              <Input
                label="Rating (1-5)"
                name="rating"
                type="number"
                min={1}
                max={5}
                value={form.rating}
                onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
                required
              />
              <Textarea
                label="Comment (max 300 chars)"
                name="comment"
                maxLength={300}
                value={form.comment}
                onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                required
              />
              <Button type="submit" disabled={submitting || !messId}>
                {submitting ? 'Submitting…' : 'Submit feedback'}
              </Button>
            </form>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your past feedback</CardTitle>
            <CardDescription>GET /api/feedback/my</CardDescription>
          </CardHeader>
          {loading ? (
            <Skeleton className="h-32 w-full" />
          ) : mine.length === 0 ? (
            <EmptyState title="No feedback yet" description="Submit your first review above." />
          ) : (
            <Table>
              <THead>
                <tr className="bg-surface-100/80 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-surface-900 dark:text-slate-400">
                  <Th>Mess</Th>
                  <Th>Month</Th>
                  <Th>Rating</Th>
                  <Th>Comment</Th>
                  <Th />
                </tr>
              </THead>
              <TBody>
                {mine.map((row) => (
                  <Tr key={row._id}>
                    <Td>{row.mess?.name || row.mess}</Td>
                    <Td>{row.month}</Td>
                    <Td>{row.rating}</Td>
                    <Td className="max-w-xs truncate">{row.comment}</Td>
                    <Td>
                      <Button type="button" size="sm" variant="outline" onClick={() => openEdit(row)}>
                        Edit
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          )}
        </Card>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Update feedback"
        description="POST /api/feedback/update/:feedbackId — deadline is 2 days before month end."
        footer={
          <>
            <Button variant="secondary" type="button" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={saveEdit}>
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Rating"
            type="number"
            min={1}
            max={5}
            value={editForm.rating}
            onChange={(e) => setEditForm((f) => ({ ...f, rating: e.target.value }))}
          />
          <Textarea
            label="Comment"
            maxLength={300}
            value={editForm.comment}
            onChange={(e) => setEditForm((f) => ({ ...f, comment: e.target.value }))}
          />
        </div>
      </Modal>
    </PageTransition>
  )
}
