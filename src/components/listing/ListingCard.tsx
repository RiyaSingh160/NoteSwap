import Link from 'next/link'
import { Listing } from '@/types'
import { formatPrice } from '@/lib/utils'

const SUBJECT_COLORS: Record<string, string> = {
  Physics:     'text-teal   bg-teal/10',
  Chemistry:   'text-amber  bg-amber/10',
  Maths:       'text-purple-400 bg-purple-400/10',
  Management:  'text-amber  bg-amber/10',
  default:     'text-teal   bg-teal/10',
}

export default function ListingCard({ listing, compact = false }: { listing: any; compact?: boolean }) {
  const tagStyle = SUBJECT_COLORS[listing.subject] ?? SUBJECT_COLORS.default

  if (compact) {
    return (
      <Link href={`/listing/${listing.id}`}
        className="card p-4 flex items-start gap-4 hover:border-white/20 hover:bg-surface2 transition-all">
        <div className="flex-1 min-w-0">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${tagStyle}`}>{listing.subject}</span>
          <p className="text-sm font-medium mt-2 leading-snug line-clamp-2">{listing.title}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted">{listing.file_type?.toUpperCase()} · {listing.page_count ?? '?'} pages</span>
            <span className="text-teal font-bold">{formatPrice(listing.price)}</span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/listing/${listing.id}`}
      className="card p-4 hover:border-white/20 hover:bg-surface2 transition-all cursor-pointer">
      <div className={`text-xs font-medium uppercase tracking-wide ${tagStyle.split(' ')[0]} mb-2`}>{listing.subject}</div>
      <div className="text-amber text-xs mb-2">{'★'.repeat(Math.round(listing.avg_rating || 0))}{'☆'.repeat(5 - Math.round(listing.avg_rating || 0))}</div>
      <p className="text-sm font-medium leading-snug line-clamp-2 mb-3">{listing.title}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">by {listing.profiles?.full_name ?? 'Seller'}</span>
        <span className="text-teal font-bold text-base">{formatPrice(listing.price)}</span>
      </div>
    </Link>
  )
}
