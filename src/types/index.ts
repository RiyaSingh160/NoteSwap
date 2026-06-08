export type Profile = {
  id: string
  full_name: string | null
  username: string | null
  avatar_url: string | null
  university: string | null
  course: string | null
  bio: string | null
  upi_id: string | null
  total_earned: number
  is_verified: boolean
  created_at: string
}

export type Listing = {
  id: string
  seller_id: string
  title: string
  description: string | null
  subject: string
  university: string | null
  course: string | null
  semester: string | null
  file_url: string
  preview_url: string | null
  thumbnail_url: string | null
  file_type: string | null
  page_count: number | null
  price: number
  is_active: boolean
  is_approved: boolean
  sales_count: number
  avg_rating: number
  tags: string[] | null
  created_at: string
  profiles?: Profile         // joined
}

export type Purchase = {
  id: string
  buyer_id: string
  listing_id: string
  seller_id: string
  amount_paid: number
  platform_fee: number
  seller_earnings: number
  razorpay_order_id: string | null
  razorpay_payment_id: string | null
  status: 'pending' | 'paid' | 'failed' | 'refunded'
  created_at: string
  listings?: Listing         // joined
}

export type Review = {
  id: string
  listing_id: string
  buyer_id: string
  purchase_id: string
  rating: number
  comment: string | null
  created_at: string
  profiles?: Profile         // joined
}

export type Payout = {
  id: string
  seller_id: string
  amount: number
  upi_id: string | null
  razorpay_payout_id: string | null
  status: 'pending' | 'processing' | 'done' | 'failed'
  created_at: string
}
