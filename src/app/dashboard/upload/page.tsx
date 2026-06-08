'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

const SUBJECTS = ['Physics','Chemistry','Maths','Management','CS','Engineering','Law','Commerce','Economics','Biology','Other']
const SEMESTERS = ['Sem 1','Sem 2','Sem 3','Sem 4','Sem 5','Sem 6','Sem 7','Sem 8']

export default function UploadPage() {
  const router = useRouter()
  const supabase = createClient()
  const [file, setFile]     = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', subject: '', university: '',
    course: '', semester: '', price: '',
  })

  function set(k: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) { toast.error('Please select a file'); return }
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not logged in')

      // Upload file to Supabase Storage
      const ext      = file.name.split('.').pop()
      const path     = `${user.id}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('notes').upload(path, file, { upsert: false })
      if (uploadError) throw uploadError

      // Create listing (pending moderation)
      const { error: dbError } = await supabase.from('listings').insert({
        seller_id:   user.id,
        title:       form.title,
        description: form.description,
        subject:     form.subject,
        university:  form.university,
        course:      form.course,
        semester:    form.semester,
        price:       parseFloat(form.price),
        file_url:    path,
        file_type:   ext,
        is_active:   false,
        is_approved: false,
      })
      if (dbError) throw dbError

      toast.success('Notes submitted for review! We\'ll go live within 24 hours.')
      router.push('/dashboard')
    } catch (err: any) {
      toast.error(err.message ?? 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold mb-2">Upload notes</h1>
      <p className="text-muted text-sm mb-8">Fill in the details and upload your file. We'll review and list it within 24 hours.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* File drop */}
        <div
          onClick={() => document.getElementById('fileInput')?.click()}
          className="border-2 border-dashed border-white/20 rounded-2xl p-10 text-center cursor-pointer hover:border-teal/50 transition-colors">
          <input id="fileInput" type="file" accept=".pdf,.pptx,.docx" className="hidden"
            onChange={e => setFile(e.target.files?.[0] ?? null)} />
          {file ? (
            <p className="text-sm text-teal font-medium">{file.name}</p>
          ) : (
            <>
              <p className="text-2xl mb-2">📄</p>
              <p className="text-sm text-muted">Click to upload PDF, PPTX, or DOCX</p>
              <p className="text-xs text-muted mt-1">Max 50MB</p>
            </>
          )}
        </div>

        <div>
          <label className="label">Title *</label>
          <input className="input" value={form.title} onChange={set('title')} required placeholder="e.g. Electromagnetic Theory — Unit 1 to 5" />
        </div>

        <div>
          <label className="label">Description</label>
          <textarea className="input h-24 resize-none" value={form.description} onChange={set('description') as any}
            placeholder="What does this cover? Why is it helpful?" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Subject *</label>
            <select className="input" value={form.subject} onChange={set('subject')} required>
              <option value="">Select subject</option>
              {SUBJECTS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Semester</label>
            <select className="input" value={form.semester} onChange={set('semester')}>
              <option value="">Select semester</option>
              {SEMESTERS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">University</label>
            <input className="input" value={form.university} onChange={set('university')} placeholder="e.g. DU, IIT, LPU" />
          </div>
          <div>
            <label className="label">Course</label>
            <input className="input" value={form.course} onChange={set('course')} placeholder="e.g. B.Tech, B.Com" />
          </div>
        </div>

        <div>
          <label className="label">Price (₹) *</label>
          <input type="number" className="input" value={form.price} onChange={set('price')} required
            placeholder="e.g. 99" min="10" max="999" />
          <p className="text-xs text-muted mt-1">You keep 85% — NoteSwap takes 15% platform fee.</p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary py-3 mt-2">
          {loading ? 'Uploading...' : 'Submit for review ↗'}
        </button>
      </form>
    </main>
  )
}
