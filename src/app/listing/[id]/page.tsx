import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import BuyButton from '@/components/listing/BuyButton'
import { formatPrice, formatDate } from '@/lib/utils'

export default async function ListingPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: listing } = await supabase
    .from('listings')
    .select('*, profiles(full_name, username, university, avg_rating)')
    .eq('id', params.id)
    .eq('is_approved', true)
    .single()

  if (!listing) notFound()

  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, profiles(full_name)')
    .eq('listing_id', params.id)
    .order('created_at', { ascending: false })
    .limit(10)

  // Check if user already bought this
  let alreadyBought = false
  if (user) {
    const { data } = await supabase.from('purchases')
      .select('id').eq('buyer_id', user.id).eq('listing_id', listing.id).eq('status', 'paid').single()
    alreadyBought = !!data
  }

  return (
    <>
      <Navbar user={user} />
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs bg-teal/10 text-teal px-3 py-1 rounded-full">{listing.subject}</span>
              {listing.file_type && <span className="text-xs text-muted uppercase">{listing.file_type}</span>}
              {listing.page_count && <span className="text-xs text-muted">{listing.page_count} pages</span>}
            </div>

            <h1 className="text-2xl font-bold mb-3 leading-snug">{listing.title}</h1>

            <div className="flex items-center gap-3 mb-5">
              <div className="text-amber text-sm">
                {'★'.repeat(Math.round(listing.avg_rating || 0))}
                {'☆'.repeat(5 - Math.round(listing.avg_rating || 0))}
              </div>
              <span className="text-muted text-sm">({reviews?.length ?? 0} reviews)</span>
              <span className="text-muted text-sm">· {listing.sales_count} sold</span>
            </div>

            <p className="text-muted leading-relaxed mb-6">{listing.description}</p>

            {listing.university && (
              <div className="flex flex-wrap gap-2 mb-6">
                {[listing.university, listing.course, listing.semester].filter(Boolean).map(tag => (
                  <span key={tag} className="text-xs bg-surface2 text-muted px-3 py-1 rounded-full border border-white/10">{tag}</span>
                ))}
              </div>
            )}

            {/* Seller info */}
            <div className="card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-teal/20 flex items-center justify-center text-teal font-bold text-sm">
                {listing.profiles?.full_name?.[0] ?? '?'}
              </div>
              <div>
                <p className="text-sm font-medium">{listing.profiles?.full_name}</p>
                <p className="text-xs text-muted">{listing.profiles?.university}</p>
              </div>
            </div>

            {/* Reviews */}
            {reviews && reviews.length > 0 && (
              <div className="mt-8">
                <h2 className="font-semibold mb-4">Reviews</h2>
                <div className="flex flex-col gap-3">
                  {reviews.map(r => (
                    <div key={r.id} className="card p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{(r as any).profiles?.full_name}</span>
                        <div className="text-amber text-xs">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                      </div>
                      {r.comment && <p className="text-muted text-sm">{r.comment}</p>}
                      <p className="text-xs text-muted mt-1">{formatDate(r.created_at)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Purchase sidebar */}
          <div className="md:col-span-1">
            <div className="card p-6 sticky top-20">
              <div className="text-3xl font-black text-teal mb-1">{formatPrice(listing.price)}</div>
              <p className="text-xs text-muted mb-6">One-time purchase · instant download</p>

              {listing.preview_url && (
                <div className="bg-surface2 rounded-xl h-40 flex items-center justify-center mb-4 text-muted text-xs">
                  Preview (first 3 pages)
                </div>
              )}

              <BuyButton listing={listing} user={user} alreadyBought={alreadyBought} />

              <ul className="mt-4 flex flex-col gap-2">
                {['Instant PDF download','Re-download anytime','Verified quality'].map(f => (
                  <li key={f} className="flex items-center gap-2 text-xs text-muted">
                    <span className="text-teal">✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
