'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function DownloadButton({ purchaseId }: { purchaseId: string }) {
  const [loading, setLoading] = useState(false)

  async function download() {
    setLoading(true)
    try {
      const res  = await fetch(`/api/download/${purchaseId}`)
      const data = await res.json()
      if (!data.url) throw new Error('Could not get download link')
      const a    = document.createElement('a')
      a.href     = data.url
      a.download = data.title ?? 'notes'
      a.click()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button onClick={download} disabled={loading}
      className="btn-primary text-xs px-4 py-2 whitespace-nowrap">
      {loading ? 'Getting link...' : '↓ Download'}
    </button>
  )
}
