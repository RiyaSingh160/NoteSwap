import Razorpay from 'razorpay'

export const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export const PLATFORM_FEE = Number(process.env.PLATFORM_FEE_PERCENT ?? 15) / 100

export function calcSplit(price: number) {
  const platformFee    = Math.round(price * PLATFORM_FEE * 100) / 100
  const sellerEarnings = Math.round((price - platformFee) * 100) / 100
  return { platformFee, sellerEarnings }
}
