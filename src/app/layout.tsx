import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'NoteSwap — Sell your study notes',
  description: 'Turn your notes into income. Sell study material to students who need it.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-bg text-ink antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1c1c22', color: '#f0eee8', border: '1px solid #ffffff12' },
          }}
        />
      </body>
    </html>
  )
}
