import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SettingsForm from '@/components/settings/SettingsForm'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: sub }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('subscriptions').select('plan, status').eq('user_id', user.id).single(),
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
      />
    </div>
  )
}
