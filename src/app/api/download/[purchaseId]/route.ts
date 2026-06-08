import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest, { params }: { params: { purchaseId: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Verify the purchase belongs to this user and is paid
  const { data: purchase } = await supabase
    .from('purchases')
    .select('*, listings(file_url, title)')
    .eq('id', params.purchaseId)
    .eq('buyer_id', user.id)
    .eq('status', 'paid')
    .single()

  if (!purchase) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Generate a signed URL valid for 1 hour (3600s)
  const { data: signedUrl, error } = await supabase.storage
    .from('notes')
    .createSignedUrl(purchase.listings.file_url, 3600)

  if (error || !signedUrl) return NextResponse.json({ error: 'Could not generate link' }, { status: 500 })

  return NextResponse.json({ url: signedUrl.signedUrl, title: purchase.listings.title })
}
