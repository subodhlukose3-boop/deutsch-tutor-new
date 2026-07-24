'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PLANS } from '@/lib/stripe'

interface PricingPageClientProps {
  isLoggedIn: boolean
  isPro: boolean
  monthlyPriceId: string
  yearlyPriceId: string
}

export default function PricingPageClient({ isLoggedIn, isPro, monthlyPriceId, yearlyPriceId }: PricingPageClientProps) {
  const [interval, setInterval] = useState<'month' | 'year'>('month')
  const [loading, setLoading] = useState(false)

  async function handleCheckout(priceId: string) {
    if (!isLoggedIn) {
      window.location.href = '/signup'
      return
    }
    if (isPro) {
      window.location.href = '/settings'
      return
    }
    setLoading(true)
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceId, interval }),
    })
    const { url } = await res.json()
    if (url) window.location.href = url
    else setLoading(false)
  }

  const priceId = interval === 'month' ? monthlyPriceId : yearlyPriceId
  const price = interval === 'month' ? PLANS.pro.monthlyPrice : (PLANS.pro.yearlyPrice / 12).toFixed(2)
  const savings = Math.round(100 - (PLANS.pro.yearlyPrice / (PLANS.pro.monthlyPrice * 12)) * 100)

  return (
    <div className="min-h-screen animated-gradient">
      {/* Background orbs */}
      <div className="fixed top-32 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-10"
        style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }} />
      <div className="fixed bottom-20 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-10"
        style={{ background: 'radial-gradient(circle, #4f46e5, transparent)' }} />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
        style={{ background: 'rgba(10,11,15,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🇩🇪</span>
          <span className="text-xl font-bold gradient-text">DeutschMeister</span>
        </Link>
        <div className="flex items-center gap-3">
          {isLoggedIn
            ? <Link href="/dashboard" className="nav-link">Dashboard</Link>
            : <Link href="/login" className="nav-link">Log in</Link>}
        </div>
      </nav>

      <div className="pt-28 pb-20 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-black mb-4">Simple, transparent pricing</h1>
            <p className="text-white/50 text-xl">Start free. Upgrade when you&apos;re ready to accelerate.</p>

            {/* Interval Toggle */}
            <div className="inline-flex items-center gap-1 mt-8 p-1 rounded-2xl"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <button
                id="billing-monthly-btn"
                onClick={() => setInterval('month')}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${interval === 'month' ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
                style={{ background: interval === 'month' ? 'rgba(139,92,246,0.3)' : 'transparent' }}>
                Monthly
              </button>
              <button
                id="billing-yearly-btn"
                onClick={() => setInterval('year')}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${interval === 'year' ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
                style={{ background: interval === 'year' ? 'rgba(139,92,246,0.3)' : 'transparent' }}>
                Yearly
                <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                  style={{ background: 'rgba(52,211,153,0.2)', color: '#34d399', border: '1px solid rgba(52,211,153,0.3)' }}>
                  -{savings}%
                </span>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Free Card */}
            <div className="glass-card p-8 flex flex-col">
              <div className="mb-6">
                <p className="text-white/50 text-sm font-medium uppercase tracking-wide mb-2">Free</p>
                <div className="flex items-end gap-1 mb-4">
                  <span className="text-5xl font-black text-white">$0</span>
                  <span className="text-white/40 mb-1">/month</span>
                </div>
                <p className="text-white/50 text-sm">Perfect for getting started with German basics.</p>
              </div>

              <ul className="space-y-3 flex-1 mb-8">
                {PLANS.free.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-white/60">
                    <span className="text-white/20 mt-0.5">✓</span> {f}
                  </li>
                ))}
                {['A2, B1, B2 levels', 'Audio pronunciation', 'Grammar analytics'].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-white/20">
                    <span className="mt-0.5">✗</span> {f}
                  </li>
                ))}
              </ul>

              {isLoggedIn ? (
                <Link href="/dashboard"
                  className="block w-full py-3 rounded-xl font-semibold text-sm text-center text-white/50 hover:text-white transition-colors"
                  style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                  Current Plan
                </Link>
              ) : (
                <Link href="/signup"
                  id="free-signup-btn"
                  className="block w-full py-3 rounded-xl font-semibold text-sm text-center hover:opacity-90 transition-opacity text-white"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  Get Started Free →
                </Link>
              )}
            </div>

            {/* Pro Card */}
            <div className="relative glass-card p-8 flex flex-col glow-purple"
              style={{ border: '1px solid rgba(139,92,246,0.4)' }}>
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="badge-pro px-4 py-1 text-sm">Most Popular</span>
              </div>

              <div className="mb-6">
                <p className="text-purple-400 text-sm font-medium uppercase tracking-wide mb-2">Pro</p>
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-5xl font-black gradient-text">${price}</span>
                  <span className="text-white/40 mb-1">/month</span>
                </div>
                {interval === 'year' && (
                  <p className="text-emerald-400 text-xs mb-2">
                    Billed ${PLANS.pro.yearlyPrice}/year · Save ${(PLANS.pro.monthlyPrice * 12 - PLANS.pro.yearlyPrice).toFixed(2)}
                  </p>
                )}
                <p className="text-white/50 text-sm">Everything you need to reach fluency.</p>
              </div>

              <ul className="space-y-3 flex-1 mb-8">
                {PLANS.pro.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-white/80">
                    <span className="text-purple-400 mt-0.5">✓</span> {f}
                  </li>
                ))}
              </ul>

              {isPro ? (
                <div className="w-full py-3 rounded-xl font-bold text-sm text-center"
                  style={{ background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.3)', color: '#34d399' }}>
                  ✓ Active Plan
                </div>
              ) : (
                <button
                  id="pro-upgrade-btn"
                  onClick={() => handleCheckout(priceId)}
                  disabled={loading}
                  className="w-full py-3 rounded-xl font-bold text-sm send-btn text-white">
                  {loading ? 'Redirecting…' : `Upgrade to Pro →`}
                </button>
              )}
            </div>
          </div>

          {/* FAQ */}
          <div className="mt-20 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {[
                { q: 'Can I cancel anytime?', a: 'Yes! Cancel anytime from your account settings. Your Pro access continues until the end of the billing period.' },
                { q: 'What happens when I hit the Free limit?', a: 'After 10 messages per day on the Free plan, you\'ll see a paywall. Your limit resets at midnight.' },
                { q: 'Is my data secure?', a: 'Yes. We use Supabase (enterprise-grade PostgreSQL) with Row Level Security. Only you can access your data.' },
                { q: 'Can I switch between monthly and yearly?', a: 'Yes! Visit the billing portal to switch your billing interval at any time.' },
              ].map((faq) => (
                <div key={faq.q} className="glass-card p-5">
                  <p className="font-semibold text-white mb-2">{faq.q}</p>
                  <p className="text-white/50 text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
