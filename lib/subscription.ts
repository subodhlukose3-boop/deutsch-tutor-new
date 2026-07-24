import { createClient } from '@/lib/supabase/server'

export type SubscriptionPlan = 'free' | 'pro'

export interface SubscriptionStatus {
  plan: SubscriptionPlan
  isActive: boolean
  currentPeriodEnd: Date | null
  cancelAtPeriodEnd: boolean
}

export const FREE_TIER_DAILY_LIMIT = 10

/**
 * Get the current user's subscription status from the DB.
 * Falls back to 'free' if no subscription record exists.
 */
export async function getSubscriptionStatus(userId: string): Promise<SubscriptionStatus> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('subscriptions')
    .select('plan, status, current_period_end, cancel_at_period_end')
    .eq('user_id', userId)
    .single()

  if (!data || data.status !== 'active') {
    return { plan: 'free', isActive: false, currentPeriodEnd: null, cancelAtPeriodEnd: false }
  }

  return {
    plan: data.plan as SubscriptionPlan,
    isActive: data.status === 'active',
    currentPeriodEnd: data.current_period_end ? new Date(data.current_period_end) : null,
    cancelAtPeriodEnd: data.cancel_at_period_end,
  }
}

/**
 * Check if a user has exceeded today's message limit.
 * Pro users have unlimited messages.
 */
export async function checkDailyLimit(userId: string): Promise<{
  allowed: boolean
  used: number
  limit: number
}> {
  const supabase = await createClient()

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('plan, status')
    .eq('user_id', userId)
    .single()

  const isPro = sub?.plan === 'pro' && sub?.status === 'active'

  if (isPro) {
    return { allowed: true, used: 0, limit: Infinity }
  }

  const today = new Date().toISOString().split('T')[0]
  const { data: usage } = await supabase
    .from('daily_usage')
    .select('message_count')
    .eq('user_id', userId)
    .eq('usage_date', today)
    .single()

  const used = usage?.message_count ?? 0
  return {
    allowed: used < FREE_TIER_DAILY_LIMIT,
    used,
    limit: FREE_TIER_DAILY_LIMIT,
  }
}
