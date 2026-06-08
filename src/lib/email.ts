import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.EMAIL_FROM ?? 'no-reply@noteswap.in'

export async function sendPurchaseConfirmation({
  buyerEmail, buyerName, listingTitle, downloadUrl, amount,
}: {
  buyerEmail: string
  buyerName: string
  listingTitle: string
  downloadUrl: string
  amount: number
}) {
  return resend.emails.send({
    from: FROM,
    to: buyerEmail,
    subject: `Your notes are ready — ${listingTitle}`,
    html: `
      <h2>Hi ${buyerName}, your purchase is confirmed!</h2>
      <p>You bought: <strong>${listingTitle}</strong> for ₹${amount}</p>
      <p><a href="${downloadUrl}" style="background:#1d9e75;color:white;padding:10px 20px;border-radius:6px;text-decoration:none">Download Notes</a></p>
      <p>Link expires in 24 hours. Log in to NoteSwap any time to re-download.</p>
    `,
  })
}

export async function sendPayoutAlert({
  sellerEmail, sellerName, amount,
}: {
  sellerEmail: string
  sellerName: string
  amount: number
}) {
  return resend.emails.send({
    from: FROM,
    to: sellerEmail,
    subject: `₹${amount} is on its way to you!`,
    html: `
      <h2>Hi ${sellerName}!</h2>
      <p>Someone just bought your notes. <strong>₹${amount}</strong> will be credited to your UPI/bank within 24 hours.</p>
      <p>Keep uploading great notes to earn more 🎉</p>
    `,
  })
}
