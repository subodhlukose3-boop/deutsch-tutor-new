import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { streamTutorResponse } from '@/lib/gemini'
import { FREE_TIER_DAILY_LIMIT } from '@/lib/subscription'

export const runtime = 'nodejs'
export const maxDuration = 60

// Demo responses when GEMINI_API_KEY is not set
const DEMO_RESPONSES = [
  {
    german_response: 'Hallo! Ich bin Lieselotte, deine KI-Deutschlehrerin. Wie heißt du?',
    english_translation: 'Hello! I am Lieselotte, your AI German teacher. What is your name?',
    grammar_correction: null,
    grammar_explanation: null,
    target_vocab_highlighted: ['Hallo', 'heißen', 'Deutschlehrerin'],
    encouragement: 'Willkommen! (Welcome!)',
  },
  {
    german_response: 'Das ist wunderbar! Schön, dich kennenzulernen. Woher kommst du?',
    english_translation: "That's wonderful! Nice to meet you. Where are you from?",
    grammar_correction: null,
    grammar_explanation: null,
    target_vocab_highlighted: ['wunderbar', 'kennenzulernen', 'woher'],
    encouragement: 'Sehr gut! (Very good!)',
  },
  {
    german_response: 'Interessant! Deutschland hat viele schöne Städte: Berlin, München und Hamburg.',
    english_translation: 'Interesting! Germany has many beautiful cities: Berlin, Munich and Hamburg.',
    grammar_correction: null,
    grammar_explanation: null,
    target_vocab_highlighted: ['interessant', 'schöne', 'Städte'],
    encouragement: 'Du lernst schnell! (You learn fast!)',
  },
  {
    german_response: 'Lass uns ein bisschen üben! Kannst du sagen: "Ich lerne Deutsch"?',
    english_translation: 'Let us practice a little! Can you say: "I am learning German"?',
    grammar_correction: null,
    grammar_explanation: null,
    target_vocab_highlighted: ['üben', 'bisschen', 'lernen'],
    encouragement: 'Weiter so! (Keep it up!)',
  },
  {
    german_response: 'Ausgezeichnet! Dein Deutsch wird immer besser. Mach weiter so!',
    english_translation: 'Excellent! Your German is getting better and better. Keep it up!',
    grammar_correction: null,
    grammar_explanation: null,
    target_vocab_highlighted: ['ausgezeichnet', 'immer besser', 'machen'],
    encouragement: 'Fantastisch! (Fantastic!)',
  },
]

let demoIndex = 0

function getDemoResponse() {
  const response = DEMO_RESPONSES[demoIndex % DEMO_RESPONSES.length]
  demoIndex++
  return response
}

export async function POST(req: NextRequest) {
  try {
    const isDemoMode = !process.env.GEMINI_API_KEY ||
      process.env.GEMINI_API_KEY === 'your-gemini-api-key-here' ||
      process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://your-project.supabase.co'

    // ── DEMO MODE ──────────────────────────────────────────────
    if (isDemoMode) {
      const body = await req.json()
      const { message } = body

      if (!message?.trim()) {
        return NextResponse.json({ error: 'Message is required' }, { status: 400 })
      }

      // Simulate small delay for realism
      await new Promise(r => setTimeout(r, 800))

      const demoResponse = getDemoResponse()
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(controller) {
          const jsonStr = JSON.stringify(demoResponse)
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk: jsonStr })}\n\n`))
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ complete: demoResponse })}\n\n`))
          controller.close()
        },
      })

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
          'X-Demo-Mode': 'true',
        },
      })
    }

    // ── 1. Auth check ─────────────────────────────────────────
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ── 2. Parse request body ──────────────────────────────────
    const body = await req.json()
    const { message, history = [], sessionId, level = 'A1' } = body

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // ── 3. Subscription & daily limit check ───────────────────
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

    // ── 4. Level guard for free users ─────────────────────────
    if (!isPro && level !== 'A1') {
      return NextResponse.json(
        { error: 'level_restricted', message: 'Free plan only includes A1 level. Upgrade to Pro to unlock A2, B1, and B2!' },
        { status: 403 }
      )
    }

    // ── 5. Stream AI response ─────────────────────────────────
    const stream = await streamTutorResponse(message, history, level)

    // ── 6. Increment daily usage counter (non-blocking) ───────
    serviceClient.rpc('increment_daily_usage', { p_user_id: user.id }).then(() => {})
    serviceClient.rpc('update_streak', { p_user_id: user.id }).then(() => {})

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
