'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { formatPrice } from '@/lib/utils'

declare global { interface Window { Razorpay: any } }

export default function BuyButton({ listing, user, alreadyBought }: {
  listing: any
  user: any
  alreadyBought: boolean
}) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleBuy() {
    if (!user) { router.push('/auth/login'); return }
    setLoading(true)

    try {
      // 1. Create Razorpay order via our API
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId: listing.id }),
      })
      const { orderId, amount, currency } = await res.json()

      // 2. Load Razorpay script
      await loadRazorpay()

      // 3. Open checkout
      const rzp = new window.Razorpay({
        key:         process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount,
        currency,
        order_id:    orderId,
        name:        'NoteSwap',
        description: listing.title,
        handler: async (response: any) => {
          // 4. Verify payment & unlock download
          const verifyRes = await fetch('/api/checkout/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              listingId:           listing.id,
            }),
          })
          const data = await verifyRes.json()
          if (data.success) {
            toast.success('Purchase successful! Redirecting to download...')
            router.push(`/dashboard/purchases/${data.purchaseId}`)
          } else {
            toast.error('Payment verification failed. Contact support.')
          }
        },
        prefill: { email: user.email },
        theme: { color: '#1d9e75' },
      })
      rzp.open()
    } catch (err: any) {
      toast.error(err.message ?? 'Checkout failed')
    } finally {
      setLoading(false)
    }
  }

  function loadRazorpay(): Promise<void> {
    return new Promise(resolve => {
      if (window.Razorpay) { resolve(); return }
      const s = document.createElement('script')
      s.src = 'https://checkout.razorpay.com/v1/checkout.js'
      s.onload = () => resolve()
      document.body.appendChild(s)
    })
  }

  if (alreadyBought) {
    return (
      <a href={`/dashboard/purchases`}
        className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-sm">
        ✓ Download again
      </a>
    )
  }

  return (
    <button onClick={handleBuy} disabled={loading}
      className="w-full btn-primary py-3 text-sm font-medium">
      {loading ? 'Opening checkout...' : `Buy for ${formatPrice(listing.price)}`}
    </button>
  )
}
