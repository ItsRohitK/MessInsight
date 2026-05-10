import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { PageTransition } from '../components/PageTransition'
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/EmptyState'
import * as messApi from '../api/mess.api'
import * as paymentApi from '../api/payment.api'
import { loadRazorpayScript } from '../services/razorpay'
import { getErrorMessage } from '../utils/errorMessage'

export function LateRegistrationPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(null)
  const [windowNote, setWindowNote] = useState(null)

  async function refresh() {
    setLoading(true)
    setWindowNote(null)
    try {
      const { data } = await messApi.getMessAvailable()
      setRows(data.data || [])
    } catch (e) {
      setRows([])
      setWindowNote(getErrorMessage(e, 'Late window unavailable'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  async function payForMess(messId) {
    const key = import.meta.env.VITE_RAZORPAY_KEY_ID
    if (!key) {
      toast.error('Add VITE_RAZORPAY_KEY_ID to your .env file')
      return
    }
    setPaying(messId)
    try {
      await loadRazorpayScript()
      const { data } = await paymentApi.createLateFeeOrder({ messId })
      const order = data.order
      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: 'MessInsight',
        description: 'Late mess registration fee',
        order_id: order.id,
        handler: async function (response) {
          try {
            await paymentApi.verifyAndAllocate({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              messId,
            })
            toast.success('Payment verified — seat allocated')
            await refresh()
          } catch (err) {
            toast.error(getErrorMessage(err, 'Verification failed'))
          } finally {
            setPaying(null)
          }
        },
        modal: {
          ondismiss: () => setPaying(null),
        },
        theme: { color: '#2563eb' },
      }
      const rz = new window.Razorpay(options)
      rz.open()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not start payment'))
      setPaying(null)
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Late registration
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            GET /api/mess/mess-available (days 1–5) → POST /api/payment/create-order → Razorpay → POST
            /api/payment/verify-and-allocate.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Available seats</CardTitle>
            <CardDescription>
              Backend returns messes with open capacity during the late window only.
            </CardDescription>
          </CardHeader>
          {loading ? (
            <Skeleton className="h-28 w-full" />
          ) : windowNote ? (
            <div className="space-y-4">
              <p className="text-sm text-amber-800 dark:text-amber-200">{windowNote}</p>
              <Button type="button" variant="outline" onClick={refresh}>
                Retry
              </Button>
            </div>
          ) : rows.length === 0 ? (
            <EmptyState
              title="No seats available"
              description="All messes may be full, or the late window is closed."
            />
          ) : (
            <ul className="space-y-3">
              {rows.map((m) => (
                <li
                  key={m._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-surface-200 bg-surface-50/80 px-4 py-3 dark:border-surface-800 dark:bg-surface-900/50"
                >
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{m.name}</p>
                    <p className="text-xs text-slate-500">Seats left: {m.seatsLeft}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="warning">Late fee</Badge>
                    <Button
                      type="button"
                      size="sm"
                      disabled={paying === m._id}
                      onClick={() => payForMess(m._id)}
                    >
                      {paying === m._id ? 'Opening…' : 'Pay & claim'}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </PageTransition>
  )
}
