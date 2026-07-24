import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const features = [
    {
      icon: '🤖',
      title: 'AI Tutor Lieselotte',
      description: 'Chat with a warm, patient native-speaker AI tutor who adapts to your CEFR level in real time.',
    },
    {
      icon: '🎯',
      title: 'CEFR Level Targeting',
      description: 'Set your start (A1) and target level (up to B2). Get a personalized roadmap to fluency.',
    },
    {
      icon: '⚡',
      title: 'Instant Grammar Feedback',
      description: 'Every message is analyzed and corrected on the spot — with clear, friendly explanations.',
    },
    {
      icon: '🔊',
      title: 'Native Pronunciation',
      description: 'Hear every German response read aloud in a native voice using text-to-speech.',
    },
    {
      icon: '📈',
      title: 'Progress Dashboard',
      description: 'Track your daily streak, goal completion %, vocabulary growth, and grammar accuracy.',
    },
    {
      icon: '🌐',
      title: 'Dual-Language Display',
      description: 'See German responses with instant English hover translations — perfect for immersion.',
    },
  ]

  const testimonials = [
    { name: 'Sarah M.', level: 'A2 → B1', quote: 'I went from zero to B1 in 4 months. The AI corrections are incredibly helpful!', avatar: '👩🏻' },
    { name: 'James K.', level: 'A1 → A2', quote: 'Finally an app that actually explains WHY I made a mistake, not just that I did.', avatar: '👨🏾' },
    { name: 'Priya R.', level: 'B1 → B2', quote: 'The streak system keeps me coming back every day. At 89-day streak now!', avatar: '👩🏽' },
  ]

  return (
    <div className="min-h-screen animated-gradient">
      {/* ─── Navbar ─────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
        style={{ background: 'rgba(10, 11, 15, 0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🇩🇪</span>
          <span className="text-xl font-bold gradient-text">DeutschMeister</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/pricing" className="nav-link">Pricing</Link>
          {user ? (
            <Link href="/dashboard"
              className="px-5 py-2 rounded-xl font-semibold text-sm send-btn text-white">
              Dashboard →
            </Link>
          ) : (
            <>
              <Link href="/login" className="nav-link">Log in</Link>
              <Link href="/signup"
                className="px-5 py-2 rounded-xl font-semibold text-sm send-btn text-white">
                Start Free →
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* ─── Hero ───────────────────────────────────────────── */}
      <section className="relative pt-32 pb-24 px-6 text-center overflow-hidden">
        {/* Orbs */}
        <div className="absolute top-20 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-20"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }} />
        <div className="absolute top-40 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-15"
          style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }} />

        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-sm font-medium"
            style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', color: '#c4b5fd' }}>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Powered by Google Gemini 2.5 Flash
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tight">
            Learn German with your{' '}
            <span className="gradient-text">AI Tutor</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/60 mb-10 max-w-2xl mx-auto font-light">
            Interactive conversations, instant grammar correction, and CEFR-level
            tracking — from <strong className="text-white/80">A1 to B2</strong> at your own pace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-lg send-btn text-white glow-purple">
              Start Learning Free
              <span className="text-xl">→</span>
            </Link>
            <Link href="/pricing"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold text-lg text-white/70 hover:text-white transition-colors"
              style={{ border: '1px solid rgba(255,255,255,0.12)' }}>
              View Pricing
            </Link>
          </div>

          <p className="mt-4 text-sm text-white/40">Free plan includes 10 messages/day · No credit card required</p>
        </div>

        {/* Demo Chat Preview */}
        <div className="relative max-w-2xl mx-auto mt-20 glass-card p-6 text-left glow-purple">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
            <span className="ml-2 text-white/40 text-xs font-mono">DeutschMeister Tutor</span>
          </div>

          <div className="space-y-4">
            <div className="flex justify-end">
              <div className="chat-bubble-user px-4 py-3 max-w-xs">
                <p className="text-sm text-white">Ich bin lerne Deutsch seit drei Monate.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-lg"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>L</div>
              <div className="chat-bubble-ai px-4 py-3 max-w-sm">
                <p className="text-sm text-white font-medium mb-1">
                  Ich lerne Deutsch seit drei Monaten! 🎉
                </p>
                <p className="text-xs text-white/50 mb-3">I have been learning German for three months!</p>
                <div className="grammar-error mb-2 text-xs text-red-300">
                  ✗ &quot;bin lerne&quot; → Use simple present: <strong>lerne</strong>
                </div>
                <div className="grammar-correction text-xs text-emerald-300">
                  ✓ Also: Monate → <strong>Monaten</strong> (dative case after &quot;seit&quot;)
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {['seit (since)', 'lernen (to learn)', 'Monaten (months-dat.)'].map(v => (
                    <span key={v} className="vocab-chip">{v}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features ───────────────────────────────────────── */}
      <section className="py-24 px-6" id="features">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">Everything you need to reach fluency</h2>
          <p className="text-white/50 text-center mb-16 text-lg">Built for serious learners who want real results.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="glass-card p-6 hover:border-purple-500/30 transition-all duration-300 group">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-200 inline-block">{f.icon}</div>
                <h3 className="text-lg font-semibold mb-2 text-white">{f.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CEFR Levels ────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">From Beginner to <span className="gradient-text">Upper Intermediate</span></h2>
          <p className="text-white/50 mb-12 text-lg">Set your target and let the AI adapt every lesson to your level.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { level: 'A1', label: 'Beginner', desc: 'Basic greetings & phrases', color: 'from-emerald-500 to-teal-500', free: true },
              { level: 'A2', label: 'Elementary', desc: 'Daily conversations', color: 'from-blue-500 to-cyan-500', free: false },
              { level: 'B1', label: 'Intermediate', desc: 'Work & travel language', color: 'from-violet-500 to-purple-500', free: false },
              { level: 'B2', label: 'Upper-Int.', desc: 'Complex topics & nuance', color: 'from-orange-500 to-amber-500', free: false },
            ].map((l) => (
              <div key={l.level} className="glass-card p-5 relative">
                {l.free && (
                  <div className="absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: 'rgba(52,211,153,0.2)', color: '#34d399', border: '1px solid rgba(52,211,153,0.3)' }}>
                    Free
                  </div>
                )}
                <div className={`text-4xl font-black mb-2 bg-gradient-to-br ${l.color} bg-clip-text text-transparent`}>
                  {l.level}
                </div>
                <div className="font-semibold text-white mb-1">{l.label}</div>
                <div className="text-white/40 text-xs">{l.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ───────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Learners are reaching their goals</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="glass-card p-6">
                <p className="text-white/70 text-sm leading-relaxed mb-4">&quot;{t.quote}&quot;</p>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{t.avatar}</span>
                  <div>
                    <div className="font-semibold text-white text-sm">{t.name}</div>
                    <div className="text-purple-400 text-xs">{t.level}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ────────────────────────────────────────────── */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-2xl mx-auto glass-card p-12">
          <div className="text-5xl mb-4">🇩🇪</div>
          <h2 className="text-4xl font-bold mb-4">Ready to speak German?</h2>
          <p className="text-white/50 mb-8">Join thousands of learners. Start your first lesson for free today.</p>
          <Link href="/signup"
            className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl font-bold text-lg send-btn text-white glow-purple">
            Begin Your Journey →
          </Link>
        </div>
      </section>

      {/* ─── Footer ─────────────────────────────────────────── */}
      <footer className="py-8 px-6 text-center border-t border-white/5">
        <p className="text-white/30 text-sm">
          © 2026 DeutschMeister · Built with ❤️ using Google Gemini AI
        </p>
      </footer>
    </div>
  )
}
