import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import ListingCard from '@/components/listing/ListingCard'

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: { q?: string; subject?: string; sort?: string }
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let query = supabase
    .from('listings')
    .select('*, profiles(full_name, username, university)')
    .eq('is_approved', true)

  if (searchParams.q) {
    query = query.textSearch('title', searchParams.q, { type: 'websearch' })
  }
  if (searchParams.subject) {
    query = query.eq('subject', searchParams.subject)
  }

  const sortField = searchParams.sort === 'price_asc'  ? 'price'       :
                    searchParams.sort === 'price_desc' ? 'price'       :
                    searchParams.sort === 'rating'     ? 'avg_rating'  : 'sales_count'
  const ascending = searchParams.sort === 'price_asc'

  query = query.order(sortField, { ascending })

  const { data: listings } = await query.limit(40)

  const subjects = ['Physics', 'Chemistry', 'Maths', 'Management', 'CS', 'Law', 'Commerce', 'Engineering']

  return (
    <>
      <Navbar user={user} />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Browse Notes</h1>

        {/* Search + filters */}
        <form method="GET" className="flex flex-wrap gap-3 mb-8">
          <input
            name="q"
            defaultValue={searchParams.q}
            placeholder="Search notes, subjects, topics..."
            className="input flex-1 min-w-48"
          />
          <select name="subject" defaultValue={searchParams.subject ?? ''} className="input w-auto">
            <option value="">All subjects</option>
            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select name="sort" defaultValue={searchParams.sort ?? ''} className="input w-auto">
            <option value="">Most popular</option>
            <option value="rating">Highest rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <button type="submit" className="btn-primary px-6">Search</button>
        </form>

        {/* Results */}
        {listings?.length === 0 ? (
          <div className="text-center py-20 text-muted">
            No notes found. Try a different search.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {listings?.map(l => <ListingCard key={l.id} listing={l} />)}
          </div>
        )}
      </main>
    </>
  )
}
