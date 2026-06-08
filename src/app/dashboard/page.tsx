import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import { formatPrice, formatDate } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data, error } = await supabase.auth.getUser()
const user = data?.user

if (!user) {
  redirect('/auth/login')
}

  const [{ data: listings }, { data: purchases }, { data: profile }] = await Promise.all([
    supabase.from('listings').select('*').eq('seller_id', user.id).order('created_at', { ascending: false }),
    supabase.from('purchases').select('*, listings(title)').eq('seller_id', user.id).eq('status', 'paid').order('created_at', { ascending: false }).limit(10),
    supabase.from('profiles').select('*').eq('id', user.id).single(),
  ])

  const totalEarned  = purchases?.reduce((s, p) => s + p.seller_earnings, 0) ?? 0
  const totalSales   = purchases?.length ?? 0
  const activeNotes  = listings?.filter(l => l.is_approved).length ?? 0

  return (
    <>
      <Navbar user={user} />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-muted text-sm">Hi, {profile?.full_name ?? user.email}</p>
          </div>
          <Link href="/dashboard/upload" className="btn-primary">+ Upload notes</Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total earned',  value: formatPrice(totalEarned) },
            { label: 'Notes sold',    value: totalSales },
            { label: 'Active notes',  value: activeNotes },
          ].map(s => (
            <div key={s.label} className="card p-5">
              <p className="text-muted text-xs mb-1">{s.label}</p>
              <p className="text-2xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* My listings */}
          <div>
            <h2 className="font-semibold mb-3 text-sm text-muted uppercase tracking-wide">My notes</h2>
            <div className="flex flex-col gap-2">
              {listings?.map(l => (
                <div key={l.id} className="card p-4 flex items-center justify-between">
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="text-sm font-medium line-clamp-1">{l.title}</p>
                    <p className="text-xs text-muted">{formatPrice(l.price)} · {l.sales_count} sales</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${l.is_approved ? 'bg-teal/10 text-teal' : 'bg-amber/10 text-amber'}`}>
                    {l.is_approved ? 'Live' : 'Pending'}
                  </span>
                </div>
              ))}
              {listings?.length === 0 && (
                <div className="card p-8 text-center text-muted text-sm">
                  No notes uploaded yet.{' '}
                  <Link href="/dashboard/upload" className="text-teal hover:underline">Upload your first one →</Link>
                </div>
              )}
            </div>
          </div>

          {/* Recent sales */}
          <div>
            <h2 className="font-semibold mb-3 text-sm text-muted uppercase tracking-wide">Recent sales</h2>
            <div className="flex flex-col gap-2">
              {purchases?.map(p => (
                <div key={p.id} className="card p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium line-clamp-1">{(p as any).listings?.title}</p>
                    <p className="text-xs text-muted">{formatDate(p.created_at)}</p>
                  </div>
                  <span className="text-teal font-bold">{formatPrice(p.seller_earnings)}</span>
                </div>
              ))}
              {purchases?.length === 0 && (
                <div className="card p-8 text-center text-muted text-sm">No sales yet. Share your listings to get started!</div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
