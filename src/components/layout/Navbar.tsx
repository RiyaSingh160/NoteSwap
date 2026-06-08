'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function Navbar({ user }: { user: any }) {
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.refresh()
  }

  return (
    <nav className="sticky top-0 z-50 bg-surface border-b border-white/[0.07] px-6 py-3 flex items-center justify-between">
      <Link href="/" className="text-xl font-bold tracking-tight">
        Note<span className="text-teal">Swap</span>
      </Link>

      <div className="flex items-center gap-6 text-sm text-muted">
        <Link href="/browse" className="hover:text-ink transition-colors">Browse</Link>
        {user && (
          <>
            <Link href="/dashboard" className="hover:text-ink transition-colors">Dashboard</Link>
            <Link href="/dashboard/upload" className="hover:text-ink transition-colors">Sell</Link>
          </>
        )}
      </div>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <span className="text-xs text-muted hidden sm:block">{user.email}</span>
            <button onClick={signOut} className="btn-outline text-xs py-2 px-4">Sign out</button>
          </>
        ) : (
          <>
            <Link href="/auth/login"  className="btn-outline text-xs py-2 px-4">Log in</Link>
            <Link href="/auth/signup" className="btn-primary text-xs py-2 px-4">Sign up ↗</Link>
          </>
        )}
      </div>
    </nav>
  )
}
