import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import ListingCard from '@/components/listing/ListingCard'

export default async function HomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: listings } = await supabase
    .from('listings')
    .select('*, profiles(full_name, username, university)')
    .eq('is_approved', true)
    .order('sales_count', { ascending: false })
    .limit(8)

  return (
    <>
      <Navbar user={user} />

      {/* Hero */}
      <section className="px-6 py-20 max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 bg-teal/10 border border-teal/20 text-teal/90 text-xs px-3 py-1.5 rounded-full mb-6">
            ♻ Give your notes a second life
          </div>
          <h1 className="text-5xl font-bold leading-tight tracking-tight mb-5">
            Turn your <span className="text-teal">study notes</span> into{' '}
            <span className="text-amber">income</span>
          </h1>
          <p className="text-muted text-lg leading-relaxed mb-8 max-w-md">
            Don't bin months of hard work. Sell your notes to juniors who need them —
            earn while helping others ace their exams.
          </p>
          <div className="flex gap-3">
            <Link href="/auth/signup" className="btn-primary px-6 py-3 text-base">Upload notes ↗</Link>
            <Link href="/browse"      className="btn-outline px-6 py-3 text-base">Browse notes</Link>
          </div>

          {/* Stats */}
          <div className="mt-10 grid grid-cols-4 border border-white/[0.07] rounded-2xl overflow-hidden">
            {[
              ['12K+',   'Notes sold'],
              ['₹4.2L+', 'Paid out'],
              ['800+',   'Universities'],
              ['4.8★',   'Avg rating'],
            ].map(([n, l]) => (
              <div key={l} className="py-4 text-center border-r border-white/[0.07] last:border-r-0">
                <div className="text-lg font-bold">{n}</div>
                <div className="text-xs text-muted mt-0.5">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Featured cards preview */}
        <div className="flex flex-col gap-3">
          {(listings ?? []).slice(0, 3).map(l => (
            <ListingCard key={l.id} listing={l} compact />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface border-y border-white/[0.07] px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs text-teal uppercase tracking-widest mb-2">How it works</p>
          <h2 className="text-3xl font-bold mb-10">Three steps to your first sale</h2>
          <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.07] border border-white/[0.07] rounded-2xl overflow-hidden">
            {[
              { n: '01', color: 'text-teal',  title: 'Upload your material', desc: 'PDFs, PPTs, scanned notes — all formats accepted. We review before listing.' },
              { n: '02', color: 'text-amber', title: 'Set your price',        desc: 'You decide what your notes are worth. Smart pricing suggestions available.' },
              { n: '03', color: 'text-coral', title: 'Get paid instantly',    desc: 'Every sale hits your account. UPI, bank transfer — your choice.' },
            ].map(s => (
              <div key={s.n} className="p-8 bg-surface2">
                <div className={`text-4xl font-black mb-4 ${s.color}`}>{s.n}</div>
                <div className="font-semibold mb-2">{s.title}</div>
                <p className="text-muted text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending listings */}
      <section className="px-6 py-16 max-w-6xl mx-auto">
        <p className="text-xs text-teal uppercase tracking-widest mb-2">Trending now</p>
        <h2 className="text-3xl font-bold mb-8">Hot picks for exam season</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(listings ?? []).map(l => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/browse" className="btn-outline px-8 py-3">View all notes →</Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-surface border-t border-white/[0.07] px-6 py-20 text-center">
        <h2 className="text-4xl font-black mb-3">Stop throwing value away.</h2>
        <p className="text-muted text-lg max-w-md mx-auto mb-8">
          Your hard work is done. Now let it earn for you.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/auth/signup" className="btn-primary px-8 py-3 text-base">Upload my first notes ↗</Link>
          <Link href="/browse"      className="btn-outline px-8 py-3 text-base">Browse notes</Link>
        </div>
      </section>

      <footer className="bg-surface border-t border-white/[0.07] px-6 py-5 flex justify-between items-center text-xs text-muted">
        <span>© 2026 NoteSwap — made for students who work smart.</span>
        <div className="flex gap-5">
          {['Privacy','Terms','Help','Contact'].map(l => (
            <a key={l} href="#" className="hover:text-ink transition-colors">{l}</a>
          ))}
        </div>
      </footer>
    </>
  )
}


