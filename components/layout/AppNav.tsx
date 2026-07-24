'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import { useState } from 'react'

interface AppNavProps {
  user: User
}

export default function AppNav({ user }: AppNavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/tutor', label: 'Tutor', icon: '🤖' },
    { href: '/settings', label: 'Settings', icon: '⚙️' },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(10, 11, 15, 0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)'
      }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-xl">🇩🇪</span>
          <span className="text-lg font-bold gradient-text hidden sm:block">DeutschMeister</span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link flex items-center gap-1.5 ${pathname === item.href ? 'active' : ''}`}>
              <span>{item.icon}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* User + Actions */}
        <div className="flex items-center gap-2">
          <Link href="/pricing"
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', color: 'white' }}>
            ⚡ Go Pro
          </Link>
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm text-white"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
              {user.email?.[0].toUpperCase() ?? 'U'}
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 glass-card p-2 shadow-2xl"
                style={{ zIndex: 100 }}>
                <p className="text-xs text-white/40 px-3 py-2 truncate">{user.email}</p>
                <div className="h-px my-1" style={{ background: 'rgba(255,255,255,0.06)' }} />
                <Link href="/settings"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                  onClick={() => setMenuOpen(false)}>
                  ⚙️ Settings
                </Link>
                <Link href="/pricing"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                  onClick={() => setMenuOpen(false)}>
                  ⚡ Upgrade to Pro
                </Link>
                <div className="h-px my-1" style={{ background: 'rgba(255,255,255,0.06)' }} />
                <button
                  onClick={handleSignOut}
                  id="signout-btn"
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left">
                  🚪 Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
