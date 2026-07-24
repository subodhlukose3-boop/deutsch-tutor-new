import SettingsForm from '@/components/settings/SettingsForm'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings' }

const isDemoMode =
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://your-project.supabase.co'

const DEMO_PROFILE = {
  display_name: 'Demo Learner',
  current_level: 'A1',
  target_level: 'B1',
  daily_goal_minutes: 15,
}

export default async function SettingsPage() {
  if (isDemoMode) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-white/50 mt-1">Manage your profile, learning goals, and subscription.</p>
        </div>
        <div className="mb-6 p-4 rounded-2xl flex items-center gap-3"
          style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)' }}>
          <span className="text-2xl">🎮</span>
          <div>
            <p className="font-semibold text-purple-300">Demo Mode — Settings Preview</p>
            <p className="text-purple-300/60 text-sm">Connect your Supabase database to save real settings.</p>
          </div>
        </div>
        <SettingsForm profile={DEMO_PROFILE} isPro={false} isDemo={true} />
      </div>
    )
  }

  const { createClient } = await import('@/lib/supabase/server')
  const { redirect } = await import('next/navigation')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const userId = user!.id
  const [{ data: profile }, { data: sub }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('subscriptions').select('plan, status').eq('user_id', userId).single(),
  ])

  const isPro = sub?.plan === 'pro' && sub?.status === 'active'

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-white/50 mt-1">Manage your profile, learning goals, and subscription.</p>
      </div>
      <SettingsForm
        profile={{
          display_name: profile?.display_name ?? null,
          current_level: profile?.current_level ?? 'A1',
          target_level: profile?.target_level ?? 'B1',
          daily_goal_minutes: profile?.daily_goal_minutes ?? 15,
        }}
        isPro={isPro}
        isDemo={false}
      />
    </div>
  )
}
