import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { streamTutorResponse } from '@/lib/gemini'
import { FREE_TIER_DAILY_LIMIT } from '@/lib/subscription'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    // ── 1. Auth check ────────────────────────────────────────────
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ── 2. Parse request body ─────────────────────────────────────
    const body = await req.json()
    const { message, history = [], sessionId, level = 'A1' } = body

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // ── 3. Subscription & daily limit check ───────────────────────
    const serviceClient = await createServiceClient()

    const { data: sub } = await serviceClient
      .from('subscriptions')
      .select('plan, status')
      .eq('user_id', user.id)
      .single()

    const isPro = sub?.plan === 'pro' && sub?.status === 'active'

    if (!isPro) {
      const today = new Date().toISOString().split('T')[0]
      const { data: usage } = await serviceClient
        .from('daily_usage')
        .select('message_count')
        .eq('user_id', user.id)
        .eq('usage_date', today)
        .single()

      const usedToday = usage?.message_count ?? 0

      if (usedToday >= FREE_TIER_DAILY_LIMIT) {
        return NextResponse.json(
          {
            error: 'daily_limit_reached',
            message: `You've used all ${FREE_TIER_DAILY_LIMIT} free messages for today. Upgrade to Pro for unlimited conversations!`,
            used: usedToday,
            limit: FREE_TIER_DAILY_LIMIT,
          },
          { status: 429 }
        )
      }
    }

    // ── 4. Level guard for free users ─────────────────────────────
    if (!isPro && level !== 'A1') {
      return NextResponse.json(
        { error: 'level_restricted', message: 'Free plan only includes A1 level. Upgrade to Pro to unlock A2, B1, and B2!' },
        { status: 403 }
      )
    }

    // ── 5. Stream AI response ─────────────────────────────────────
    const stream = await streamTutorResponse(message, history, level)

    // ── 6. Increment daily usage counter (non-blocking) ──────────
    serviceClient.rpc('increment_daily_usage', { p_user_id: user.id }).then(() => {})
    serviceClient.rpc('update_streak', { p_user_id: user.id }).then(() => {})

    // Update total messages on profile
    serviceClient
      .from('profiles')
      .update({ total_messages: supabase.rpc('get_daily_message_count', { p_user_id: user.id }) })
      .eq('id', user.id)
      .then(() => {})

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (err) {
    console.error('[Chat API Error]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
