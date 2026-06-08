import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import { formatPrice, formatDate } from '@/lib/utils'
import DownloadButton from '@/components/dashboard/DownloadButton'

export default async function PurchasesPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: purchases } = await supabase
    .from('purchases')
    .select('*, listings(title, subject, file_type, page_count)')
    .eq('buyer_id', user.id)
    .eq('status', 'paid')
    .order('created_at', { ascending: false })

  return (
    <>
      <Navbar user={user} />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold mb-8">My purchases</h1>
        {purchases?.length === 0 ? (
          <div className="card p-12 text-center text-muted">
            No purchases yet. <a href="/browse" className="text-teal hover:underline">Browse notes →</a>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {purchases?.map(p => (
              <div key={p.id} className="card p-5 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium line-clamp-1">{(p as any).listings?.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted">{(p as any).listings?.subject}</span>
                    <span className="text-xs text-muted">{(p as any).listings?.file_type?.toUpperCase()}</span>
                    <span className="text-xs text-muted">{formatDate(p.created_at)}</span>
                    <span className="text-xs text-teal">{formatPrice(p.amount_paid)}</span>
                  </div>
                </div>
                <DownloadButton purchaseId={p.id} />
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}
