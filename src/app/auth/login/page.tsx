// 'use client'
// import { useState } from 'react'
// import Link from 'next/link'
// import { useRouter } from 'next/navigation'
// import { createClient } from '@/lib/supabase/client'
// import toast from 'react-hot-toast'

// export default function LoginPage() {
//   const [email, setEmail]       = useState('')
//   const [password, setPassword] = useState('')
//   const [loading, setLoading]   = useState(false)
//   const router = useRouter()
//   const supabase = createClient()

//   async function handleLogin(e: React.FormEvent) {
//     e.preventDefault()
//     setLoading(true)
//     const { error } = await supabase.auth.signInWithPassword({ email, password })
//     if (error) { toast.error(error.message); setLoading(false); return }
//     router.push('/dashboard')
//     router.refresh()
//   }

//   async function handleGoogle() {
//     await supabase.auth.signInWithOAuth({
//       provider: 'google',
//       options: { redirectTo: `${location.origin}/auth/callback` },
//     })
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center px-4">
//       <div className="card p-8 w-full max-w-sm">
//         <div className="text-center mb-8">
//           <h1 className="text-2xl font-bold">Note<span className="text-teal">Swap</span></h1>
//           <p className="text-muted text-sm mt-1">Welcome back</p>
//         </div>

//         <button onClick={handleGoogle}
//           className="w-full btn-outline py-3 mb-4 flex items-center justify-center gap-2">
//           <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
//           Continue with Google
//         </button>

//         <div className="flex items-center gap-3 my-4">
//           <div className="flex-1 h-px bg-white/10" />
//           <span className="text-xs text-muted">or</span>
//           <div className="flex-1 h-px bg-white/10" />
//         </div>

//         <form onSubmit={handleLogin} className="flex flex-col gap-4">
//           <div>
//             <label className="label">Email</label>
//             <input type="email" className="input" value={email}
//               onChange={e => setEmail(e.target.value)} required placeholder="you@college.edu" />
//           </div>
//           <div>
//             <label className="label">Password</label>
//             <input type="password" className="input" value={password}
//               onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />
//           </div>
//           <button type="submit" disabled={loading} className="btn-primary py-3 mt-2">
//             {loading ? 'Signing in...' : 'Sign in'}
//           </button>
//         </form>

//         <p className="text-center text-sm text-muted mt-6">
//           No account?{' '}
//           <Link href="/auth/signup" className="text-teal hover:underline">Sign up free</Link>
//         </p>
//       </div>
//     </div>
//   )
// }

'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [gLoading, setGLoading] = useState(false)
  const [error, setError]       = useState('')
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
  e.preventDefault()
  setError('')
  setLoading(true)

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ 
      email, 
      password 
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    if (data?.session) {
      // Store session manually
      localStorage.setItem('sb-session', JSON.stringify(data.session))
      // Force hard navigation
      window.location.replace('/dashboard')
      return
    }

    setError('No session returned. Try again.')
    setLoading(false)

  } catch (err: any) {
    setError(err.message ?? 'Something went wrong')
    setLoading(false)
  }
}

  async function handleGoogle() {
    setGLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
    if (error) { setError(error.message); setGLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Note<span className="text-teal">Swap</span></h1>
          <p className="text-muted text-sm mt-1">Welcome back</p>
        </div>

        {error && (
          <div className="bg-coral/10 border border-coral/30 rounded-xl px-4 py-3 mb-4 text-sm text-red-400">
            {error}
          </div>
        )}

        <button onClick={handleGoogle} disabled={gLoading}
          className="w-full btn-outline py-3 mb-4 flex items-center justify-center gap-2">
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          {gLoading ? 'Redirecting...' : 'Continue with Google'}
        </button>

        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs text-muted">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={email}
              onChange={e => setEmail(e.target.value)} required placeholder="you@college.edu" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" value={password}
              onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary py-3 mt-2">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-sm text-muted mt-6">
          No account?{' '}
          <Link href="/auth/signup" className="text-teal hover:underline">Sign up free</Link>
        </p>
      </div>
    </div>
  )
}
