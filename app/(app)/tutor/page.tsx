import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ChatInterface from '@/components/chat/ChatInterface'
import type { CEFRLevel } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'AI Tutor' }

export default async function TutorPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; level?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params = await searchParams
  const topic = params.topic
  const requestedLevel = (params.level ?? 'A1') as CEFRLevel

  // Fetch subscription + usage in parallel
  const [{ data: sub }, { data: usage }] = await Promise.all([
    supabase.from('subscriptions').select('plan, status').eq('user_id', user.id).single(),
    supabase.from('daily_usage')
      .select('message_count')
      .eq('user_id', user.id)
      .eq('usage_date', new Date().toISOString().split('T')[0])
      .single(),
  ])

  const isPro = sub?.plan === 'pro' && sub?.status === 'active'
  const messagesUsed = usage?.message_count ?? 0

  // Force A1 for free users
  const level: CEFRLevel = isPro ? requestedLevel : 'A1'

  return (
    <ChatInterface
      isPro={isPro}
      initialLevel={level}
      initialTopic={topic}
      messagesUsed={messagesUsed}
    />
  )
}
