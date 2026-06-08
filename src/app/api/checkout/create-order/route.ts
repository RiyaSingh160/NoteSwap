import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { razorpay, calcSplit } from '@/lib/razorpay'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { listingId } = await req.json()

  const { data: listing, error } = await supabase
    .from('listings')
    .select('id, price, seller_id, title, is_approved')
    .eq('id', listingId)
    .eq('is_approved', true)
    .single()

  if (error || !listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })

  const { platformFee, sellerEarnings } = calcSplit(listing.price)

  // Create Razorpay order (amount in paise)
  const order = await razorpay.orders.create({
    amount:   Math.round(listing.price * 100),
    currency: 'INR',
    receipt:  `ns_${listingId.slice(0, 8)}`,
    notes: {
      listing_id:      listingId,
      buyer_id:        user.id,
      seller_id:       listing.seller_id,
      seller_earnings: sellerEarnings.toString(),
      platform_fee:    platformFee.toString(),
    },
  })

  // Create a pending purchase record
  await supabase.from('purchases').insert({
    buyer_id:         user.id,
    listing_id:       listingId,
    seller_id:        listing.seller_id,
    amount_paid:      listing.price,
    platform_fee:     platformFee,
    seller_earnings:  sellerEarnings,
    razorpay_order_id: order.id,
    status:           'pending',
  })

  return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency })
}
