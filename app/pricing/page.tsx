import { createClient } from '@/lib/supabase/server'
import PricingPageClient from '@/components/pricing/PricingPageClient'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pricing — DeutschMeister',
  description: 'Start free or upgrade to Pro for unlimited German tutoring. Simple pricing, cancel anytime.',
}

export default async function PricingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let isPro = false
  if (user) {
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('plan, status')
      .eq('user_id', user.id)
      .single()
    isPro = sub?.plan === 'pro' && sub?.status === 'active'
  }

  return (
    <PricingPageClient
      isLoggedIn={!!user}
      isPro={isPro}
      monthlyPriceId={process.env.STRIPE_PRO_MONTHLY_PRICE_ID ?? ''}
      yearlyPriceId={process.env.STRIPE_PRO_YEARLY_PRICE_ID ?? ''}
    />
  )
}
