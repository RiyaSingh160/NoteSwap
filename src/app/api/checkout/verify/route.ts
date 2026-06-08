import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { sendPurchaseConfirmation, sendPayoutAlert } from '@/lib/email'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, listingId } = await req.json()

  // Verify HMAC signature
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex')

  if (expectedSig !== razorpay_signature) {
    return NextResponse.json({ success: false, error: 'Signature mismatch' }, { status: 400 })
  }

  // Update purchase to paid (use admin client to bypass RLS)
  const admin = createAdminClient()
  const { data: purchase } = await admin
    .from('purchases')
    .update({ status: 'paid', razorpay_payment_id })
    .eq('razorpay_order_id', razorpay_order_id)
    .select('*, listings(title, seller_id), profiles!buyer_id(email, full_name)')
    .single()

  if (!purchase) return NextResponse.json({ success: false }, { status: 500 })

  // Increment sales_count
  await admin.rpc('increment', { table: 'listings', id: listingId, column: 'sales_count' })

  // Send emails
  try {
    const buyerProfile = await admin.from('profiles').select('*').eq('id', user.id).single()
    const sellerAuth   = await admin.auth.admin.getUserById(purchase.seller_id)

    await sendPurchaseConfirmation({
      buyerEmail:   user.email!,
      buyerName:    buyerProfile.data?.full_name ?? 'Student',
      listingTitle: purchase.listings?.title ?? '',
      downloadUrl:  `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/purchases/${purchase.id}`,
      amount:       purchase.amount_paid,
    })

    if (sellerAuth.data.user?.email) {
      await sendPayoutAlert({
        sellerEmail: sellerAuth.data.user.email,
        sellerName:  'there',
        amount:      purchase.seller_earnings,
      })
    }
  } catch (e) { console.error('Email error:', e) }

  return NextResponse.json({ success: true, purchaseId: purchase.id })
}
