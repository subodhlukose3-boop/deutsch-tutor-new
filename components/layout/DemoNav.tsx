'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function DemoNav() {
  const pathname = usePathname()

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
      {/* Demo Banner */}
      <div className="w-full py-1.5 text-center text-xs font-semibold"
        style={{ background: 'linear-gradient(90deg, #7c3aed, #4f46e5)', color: 'white' }}>
        🎮 Demo Mode — Connect Supabase + Gemini to unlock full functionality
        <Link href="/pricing" className="ml-3 underline opacity-80 hover:opacity-100">View Plans</Link>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🇩🇪</span>
          <span className="text-lg font-bold gradient-text hidden sm:block">DeutschMeister</span>
        </Link>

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

        <div className="flex items-center gap-2">
          <Link href="/pricing"
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', color: 'white' }}>
            ⚡ Go Pro
          </Link>
          <div className="w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm text-white"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
            D
          </div>
        </div>
      </div>
    </nav>
  )
}
