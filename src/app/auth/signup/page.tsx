'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', university: '' })
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  function set(k: string) { return (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value })) }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { data ,error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.name, university: form.university } },
    })


  console.log('Signup result:', data, error) 

    if (error) { toast.error(error.message); setLoading(false); return }
    toast.success('Account created! Please sign in.')
    router.push('/auth/login')
  }
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Note<span className="text-teal">Swap</span></h1>
          <p className="text-muted text-sm mt-1">Start earning from your notes</p>
        </div>

        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <div>
            <label className="label">Full name</label>
            <input className="input" value={form.name} onChange={set('name')} required placeholder="Priya Sharma" />
          </div>
          <div>
            <label className="label">College email</label>
            <input type="email" className="input" value={form.email} onChange={set('email')} required placeholder="you@college.edu" />
          </div>
          <div>
            <label className="label">University</label>
            <input className="input" value={form.university} onChange={set('university')} placeholder="e.g. University of Delhi" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" value={form.password} onChange={set('password')} required placeholder="Min 8 characters" minLength={8} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary py-3 mt-2">
            {loading ? 'Creating account...' : 'Create account ↗'}
          </button>
        </form>

        <p className="text-center text-xs text-muted mt-4 leading-relaxed">
          By signing up you agree to our{' '}
          <a href="/terms" className="text-teal hover:underline">Terms</a> and{' '}
          <a href="/privacy" className="text-teal hover:underline">Privacy Policy</a>.
        </p>
        <p className="text-center text-sm text-muted mt-4">
          Have an account?{' '}
          <Link href="/auth/login" className="text-teal hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

