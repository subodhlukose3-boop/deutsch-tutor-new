import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-06-24.dahlia' as any,
})

export const PLANS = {
  free: {
    name: 'Free',
    messagesPerDay: 10,
    levels: ['A1'],
    features: [
      '10 AI messages per day',
      'A1 level content only',
      'Basic progress tracking',
      'Grammar feedback',
    ],
  },
  pro: {
    name: 'Pro',
    messagesPerDay: Infinity,
    levels: ['A1', 'A2', 'B1', 'B2'],
    monthlyPrice: 9.99,
    yearlyPrice: 89,
    features: [
      'Unlimited AI chat',
      'All CEFR levels (A1–B2)',
      'Personalized lesson plans',
      'Audio pronunciation mode',
      'Detailed grammar analytics',
      'Custom daily targets',
      'Priority support',
    ],
  },
} as const
