import ChatInterface from '@/components/chat/ChatInterface'
import type { CEFRLevel } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'AI Tutor' }

const isDemoMode =
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://your-project.supabase.co'

export default async function TutorPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; level?: string }>
}) {
  const params = await searchParams
  const topic = params.topic
  const requestedLevel = (params.level ?? 'A1') as CEFRLevel

  if (isDemoMode) {
    return (
      <ChatInterface
        isPro={false}
        initialLevel="A1"
        initialTopic={topic}
        messagesUsed={0}
        isDemoMode={true}
      />
    )
  }

  const { createClient } = await import('@/lib/supabase/server')
  const { redirect } = await import('next/navigation')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const userId = user!.id
  const [{ data: sub }, { data: usage }] = await Promise.all([
    supabase.from('subscriptions').select('plan, status').eq('user_id', userId).single(),
    supabase.from('daily_usage')
      .select('message_count')
      .eq('user_id', userId)
      .eq('usage_date', new Date().toISOString().split('T')[0])
      .single(),
  ])

  const isPro = sub?.plan === 'pro' && sub?.status === 'active'
  const messagesUsed = usage?.message_count ?? 0
  const level: CEFRLevel = isPro ? requestedLevel : 'A1'

  return (
    <ChatInterface
      isPro={isPro}
      initialLevel={level}
      initialTopic={topic}
      messagesUsed={messagesUsed}
      isDemoMode={false}
    />
  )
}
