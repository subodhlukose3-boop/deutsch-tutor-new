#!/usr/bin/env node
/**
 * Test Script: Free Tier Message Limit Enforcement
 *
 * Runs two categories of tests:
 *  - UNIT tests: pure logic simulation (always run, no server needed)
 *  - INTEGRATION tests: real HTTP calls (requires `npm run dev` to be running)
 *
 * Usage:
 *   # Unit tests only (no server needed):
 *   node scripts/test-message-limit.ts
 *
 *   # Full suite (start dev server first):
 *   npm run dev &
 *   node scripts/test-message-limit.ts
 */

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
const FREE_LIMIT = 10

const results: { testName: string; passed: boolean; detail: string }[] = []

function pass(testName: string, detail = '') {
  results.push({ testName, passed: true, detail })
  console.log(`  ✅ PASS  ${testName}${detail ? `\n         ${detail}` : ''}`)
}

function fail(testName: string, detail = '') {
  results.push({ testName, passed: false, detail })
  console.log(`  ❌ FAIL  ${testName}${detail ? `\n         ${detail}` : ''}`)
}

function skip(testName: string, reason = '') {
  console.log(`  ⏭  SKIP  ${testName}${reason ? ` — ${reason}` : ''}`)
}

async function checkServerAvailable(): Promise<boolean> {
  try {
    const ctrl = new AbortController()
    const timeout = setTimeout(() => ctrl.abort(), 2000)
    await fetch(`${APP_URL}/`, { signal: ctrl.signal })
    clearTimeout(timeout)
    return true
  } catch {
    return false
  }
}

async function fetchAPI(path: string, options: RequestInit = {}): Promise<{ status: number; body: any }> {
  const response = await fetch(`${APP_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
  })
  let body: any = null
  try { body = await response.json() } catch {}
  return { status: response.status, body }
}

// ─── UNIT TESTS (no server required) ─────────────────────────────────────────

function runUnitTests() {
  console.log('\n📦 UNIT TESTS (pure logic — no server required)\n')

  // Test: Free limit logic
  console.log('▶ Daily message limit simulation')
  const checkLimit = (used: number, isPro: boolean) =>
    isPro ? { allowed: true, limit: Infinity } : { allowed: used < FREE_LIMIT, limit: FREE_LIMIT }

  let allAllowed = true
  for (let i = 1; i <= 10; i++) {
    if (!checkLimit(i - 1, false).allowed) { allAllowed = false; break }
  }
  allAllowed
    ? pass('Messages 1–10 allowed for free users', 'Limit check allows used=0 through used=9')
    : fail('Messages 1–10 should all be allowed')

  const msg11 = checkLimit(10, false)
  !msg11.allowed
    ? pass('Message 11 blocked (used=10 >= limit=10)')
    : fail('Message 11 should be blocked when used=10')

  // Test: Pro bypass
  console.log('\n▶ Pro subscription bypass')
  const proResult = checkLimit(999, true)
  proResult.allowed && proResult.limit === Infinity
    ? pass('Pro user has unlimited messages', `allowed=${proResult.allowed}, limit=${proResult.limit}`)
    : fail('Pro bypass failed — expected allowed=true, limit=Infinity')

  const freeAt10 = checkLimit(10, false)
  !freeAt10.allowed
    ? pass('Free user blocked at 10 messages')
    : fail('Free user at 10 messages should be blocked')

  // Test: CEFR level gating
  console.log('\n▶ CEFR level access control')
  const canAccessLevel = (level: string, isPro: boolean) => isPro || level === 'A1'

  canAccessLevel('A1', false)
    ? pass('Free user can access A1')
    : fail('Free user should access A1')

  !canAccessLevel('A2', false)
    ? pass('Free user blocked from A2')
    : fail('Free user should NOT access A2')

  !canAccessLevel('B1', false)
    ? pass('Free user blocked from B1')
    : fail('Free user should NOT access B1')

  !canAccessLevel('B2', false)
    ? pass('Free user blocked from B2')
    : fail('Free user should NOT access B2')

  canAccessLevel('B2', true)
    ? pass('Pro user can access B2')
    : fail('Pro user should access all levels')

  // Test: Streak logic
  console.log('\n▶ Streak calculation')
  const calculateStreak = (lastDate: string | null, currentStreak: number): number => {
    if (!lastDate) return 1
    const last = new Date(lastDate)
    const today = new Date()
    last.setHours(0, 0, 0, 0)
    today.setHours(0, 0, 0, 0)
    const diffDays = Math.round((today.getTime() - last.getTime()) / 86400000)
    if (diffDays === 0) return currentStreak          // same day, no change
    if (diffDays === 1) return currentStreak + 1      // consecutive
    return 1                                           // streak broken
  }

  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const twoDaysAgo = new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0]

  calculateStreak(yesterday, 5) === 6
    ? pass('Consecutive day increments streak', '5 → 6')
    : fail('Streak should increment on consecutive day')

  calculateStreak(twoDaysAgo, 5) === 1
    ? pass('Missed day resets streak to 1', '5 → 1')
    : fail('Streak should reset when a day is missed')

  calculateStreak(today, 5) === 5
    ? pass('Same day keeps streak unchanged', '5 → 5')
    : fail('Streak should not change on same day')

  calculateStreak(null, 0) === 1
    ? pass('New user gets streak=1 on first message')
    : fail('First-time user should get streak=1')
}

// ─── INTEGRATION TESTS (require running server) ───────────────────────────────

async function runIntegrationTests() {
  console.log('\n🌐 INTEGRATION TESTS (requires dev server at', APP_URL, ')\n')

  // Test: Unauthenticated
  console.log('▶ Auth enforcement')
  try {
    const { status } = await fetchAPI('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message: 'Hello' }),
    })
    status === 401
      ? pass('Unauthenticated → 401', `Got HTTP ${status}`)
      : fail('Unauthenticated → 401', `Expected 401, got ${status}`)
  } catch (err: any) {
    fail('Unauthenticated request', String(err.message))
  }

  // Test: Empty message
  console.log('\n▶ Input validation')
  try {
    const { status } = await fetchAPI('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message: '' }),
    })
    ;[400, 401].includes(status)
      ? pass('Empty message → 400 or 401', `Got HTTP ${status}`)
      : fail('Empty message validation', `Expected 400 or 401, got ${status}`)
  } catch (err: any) {
    fail('Empty message request', String(err.message))
  }

  // Test: Missing body
  console.log('\n▶ Missing body')
  try {
    const { status } = await fetchAPI('/api/chat', { method: 'POST', body: '{}' })
    ;[400, 401].includes(status)
      ? pass('Missing message body → 400 or 401', `Got HTTP ${status}`)
      : fail('Missing body validation', `Expected 400 or 401, got ${status}`)
  } catch (err: any) {
    fail('Missing body request', String(err.message))
  }
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n══════════════════════════════════════════════')
  console.log('  DeutschMeister — Paywall Test Suite')
  console.log('══════════════════════════════════════════════')

  runUnitTests()

  const serverUp = await checkServerAvailable()
  if (serverUp) {
    await runIntegrationTests()
  } else {
    console.log('\n🌐 INTEGRATION TESTS\n')
    console.log(`  ℹ Server not running at ${APP_URL}`)
    skip('Unauthenticated → 401', 'start with `npm run dev`')
    skip('Empty message → 400', 'start with `npm run dev`')
    skip('Missing body → 400', 'start with `npm run dev`')
  }

  const passed = results.filter(r => r.passed).length
  const failed = results.filter(r => !r.passed).length
  console.log('\n══════════════════════════════════════════════')
  console.log(`  Results: ${passed} passed · ${failed} failed`)
  console.log('══════════════════════════════════════════════\n')

  if (failed > 0) {
    console.log('⚠  Some tests failed. Review the output above.\n')
    process.exit(1)
  } else {
    console.log('🎉 All tests passed!\n')
    process.exit(0)
  }
}

main().catch((err) => {
  console.error('Test runner error:', err)
  process.exit(1)
})
