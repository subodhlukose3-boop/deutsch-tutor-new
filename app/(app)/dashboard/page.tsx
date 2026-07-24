import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export const metadata = { title: 'Dashboard' }

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ upgraded?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params = await searchParams

  // Fetch profile, subscription, and today's usage in parallel
  const [{ data: profile }, { data: sub }, { data: usage }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('subscriptions').select('plan, status, current_period_end').eq('user_id', user.id).single(),
    supabase.from('daily_usage').select('message_count, minutes_studied').eq('user_id', user.id).eq('usage_date', new Date().toISOString().split('T')[0]).single(),
  ])

  const isPro = sub?.plan === 'pro' && sub?.status === 'active'
  const messagesUsed = usage?.message_count ?? 0
  const messageLimit = isPro ? Infinity : 10
  const minutesStudied = usage?.minutes_studied ?? 0
  const dailyGoal = profile?.daily_goal_minutes ?? 15
  const streak = profile?.streak_count ?? 0
  const currentLevel = profile?.current_level ?? 'A1'
  const targetLevel = profile?.target_level ?? 'B1'

  const LEVELS = ['A1', 'A2', 'B1', 'B2']
  const currentIdx = LEVELS.indexOf(currentLevel)
  const targetIdx = LEVELS.indexOf(targetLevel)
  const cefrProgress = Math.min(100, (currentIdx / Math.max(1, targetIdx)) * 100)

  const dailyGoalPercent = Math.min(100, (minutesStudied / dailyGoal) * 100)
  const messagePercent = isPro ? 0 : Math.min(100, (messagesUsed / 10) * 100)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Upgrade success banner */}
      {params.upgraded && (
        <div className="mb-6 p-4 rounded-2xl flex items-center gap-3"
          style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.3)' }}>
          <span className="text-2xl">🎉</span>
          <div>
            <p className="font-semibold text-emerald-300">Welcome to DeutschMeister Pro!</p>
            <p className="text-emerald-300/60 text-sm">Unlimited conversations, all CEFR levels unlocked.</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Guten Tag, {profile?.display_name?.split(' ')[0] ?? 'Lerner'}! 👋
          </h1>
          <p className="text-white/50 mt-1">Here&apos;s your progress today.</p>
        </div>
        <Link href="/tutor"
          className="px-6 py-3 rounded-xl font-bold text-sm send-btn text-white hidden sm:inline-flex items-center gap-2">
          🤖 Start Lesson
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Streak */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white/50 text-sm font-medium">Current Streak</p>
            <span className="text-2xl streak-fire">🔥</span>
          </div>
          <p className="text-4xl font-black text-white">{streak}</p>
          <p className="text-white/40 text-xs mt-1">days in a row</p>
        </div>

        {/* Daily Goal */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white/50 text-sm font-medium">Daily Goal</p>
            <span className="text-2xl">⏱️</span>
          </div>
          <p className="text-4xl font-black text-white">{minutesStudied}<span className="text-lg text-white/40">/{dailyGoal}m</span></p>
          <div className="mt-3 progress-track h-1.5">
            <div className="progress-fill" style={{ width: `${dailyGoalPercent}%` }} />
          </div>
          <p className="text-white/40 text-xs mt-1">{dailyGoalPercent.toFixed(0)}% complete</p>
        </div>

        {/* Messages Today */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white/50 text-sm font-medium">Messages Today</p>
            <span className="text-2xl">💬</span>
          </div>
          {isPro ? (
            <>
              <p className="text-4xl font-black text-white">{messagesUsed}</p>
              <p className="text-emerald-400 text-xs mt-1">∞ Unlimited (Pro)</p>
            </>
          ) : (
            <>
              <p className="text-4xl font-black text-white">{messagesUsed}<span className="text-lg text-white/40">/10</span></p>
              <div className="mt-3 progress-track h-1.5">
                <div className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${messagePercent}%`,
                    background: messagePercent >= 80 ? 'linear-gradient(90deg, #ef4444, #f59e0b)' : 'linear-gradient(90deg, #7c3aed, #4f46e5)'
                  }} />
              </div>
              {messagesUsed >= 10 ? (
                <Link href="/pricing" className="text-yellow-400 text-xs mt-1 hover:underline block">
                  ⚡ Limit reached — Upgrade
                </Link>
              ) : (
                <p className="text-white/40 text-xs mt-1">{10 - messagesUsed} remaining today</p>
              )}
            </>
          )}
        </div>

        {/* CEFR Level */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white/50 text-sm font-medium">CEFR Progress</p>
            <span className="text-2xl">🎯</span>
          </div>
          <div className="flex items-end gap-2">
            <p className="text-4xl font-black gradient-text">{currentLevel}</p>
            <p className="text-white/40 text-sm mb-1">→ {targetLevel}</p>
          </div>
          <div className="mt-3 progress-track h-1.5">
            <div className="h-full rounded-full transition-all"
              style={{ width: `${cefrProgress}%`, background: 'linear-gradient(90deg, #a78bfa, #60a5fa)' }} />
          </div>
          <p className="text-white/40 text-xs mt-1">Level {currentIdx + 1} of {targetIdx + 1}</p>
        </div>
      </div>

      {/* Bottom: Quick actions + subscription */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Start */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Practice</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { topic: 'Introductions', emoji: '👋', level: 'A1', desc: 'Greet people and introduce yourself' },
              { topic: 'Food & Dining', emoji: '🍽️', level: 'A1', desc: 'Order food and talk about meals' },
              { topic: 'Travel', emoji: '✈️', level: isPro ? 'A2' : 'A1', desc: 'Navigate transportation & directions' },
            ].map((t) => (
              <Link
                key={t.topic}
                href={`/tutor?topic=${encodeURIComponent(t.topic)}&level=${t.level}`}
                className="glass-card-sm p-4 hover:border-purple-500/30 transition-all group cursor-pointer block">
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">{t.emoji}</div>
                <p className="font-semibold text-sm text-white">{t.topic}</p>
                <p className="text-white/40 text-xs mt-1">{t.desc}</p>
                <span className="mt-2 inline-block text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ background: 'rgba(139,92,246,0.15)', color: '#c4b5fd', border: '1px solid rgba(139,92,246,0.2)' }}>
                  {t.level}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Subscription Card */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Your Plan</h2>
          {isPro ? (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="badge-pro">PRO</span>
                <span className="text-white font-semibold">Active</span>
              </div>
              <p className="text-white/50 text-sm mb-4">Unlimited messages · All CEFR levels · Audio mode</p>
              {sub?.current_period_end && (
                <p className="text-white/30 text-xs">
                  Renews {new Date(sub.current_period_end).toLocaleDateString()}
                </p>
              )}
              <form action="/api/stripe/portal" method="POST">
                <button id="manage-billing-btn" type="submit"
                  className="mt-4 w-full py-2 rounded-xl text-sm font-semibold text-white/60 hover:text-white transition-colors"
                  style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                  Manage Billing →
                </button>
              </form>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  FREE
                </span>
              </div>
              <ul className="space-y-1.5 mb-4">
                {['10 messages/day', 'A1 level only', 'Basic tracking'].map((f) => (
                  <li key={f} className="text-sm text-white/40 flex items-center gap-2">
                    <span className="text-white/20">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link href="/pricing"
                className="block w-full py-2.5 rounded-xl text-sm font-bold text-center send-btn text-white">
                ⚡ Upgrade to Pro
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile CTA */}
      <div className="mt-6 sm:hidden">
        <Link href="/tutor"
          className="w-full block py-4 rounded-2xl font-bold text-center send-btn text-white text-lg">
          🤖 Start Lesson
        </Link>
      </div>
    </div>
  )
}
