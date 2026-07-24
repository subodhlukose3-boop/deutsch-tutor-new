'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { CEFRLevel } from '@/lib/utils'
import { CEFR_LEVELS, CEFR_DESCRIPTIONS } from '@/lib/utils'

interface SettingsFormProps {
  profile: {
    display_name: string | null
    current_level: string
    target_level: string
    daily_goal_minutes: number
  }
  isPro: boolean
  isDemo?: boolean
}

export default function SettingsForm({ profile, isPro, isDemo = false }: SettingsFormProps) {
  const [displayName, setDisplayName] = useState(profile.display_name ?? '')
  const [currentLevel, setCurrentLevel] = useState<CEFRLevel>(profile.current_level as CEFRLevel)
  const [targetLevel, setTargetLevel] = useState<CEFRLevel>(profile.target_level as CEFRLevel)
  const [dailyGoal, setDailyGoal] = useState(profile.daily_goal_minutes)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error: updateError } = await supabase.from('profiles').update({
      display_name: displayName,
      current_level: currentLevel,
      target_level: targetLevel,
      daily_goal_minutes: dailyGoal,
      updated_at: new Date().toISOString(),
    }).eq('id', user.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setSaved(true)
      router.refresh()
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  async function handleManageBilling() {
    const res = await fetch('/api/stripe/portal', { method: 'POST' })
    const { url } = await res.json()
    if (url) window.location.href = url
  }

  const allowedLevels = isPro ? CEFR_LEVELS : ['A1' as CEFRLevel]
  const dailyGoalOptions = [5, 10, 15, 20, 30, 45, 60]

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Display Name */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">👤 Profile</h2>
        <div>
          <label className="block text-sm text-white/60 mb-1.5 font-medium">Display Name</label>
          <input
            id="settings-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="chat-input w-full px-4 py-3 text-sm max-w-sm"
          />
        </div>
      </div>

      {/* CEFR Levels */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">🎯 Language Goals</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm text-white/60 mb-3 font-medium">Current Level</label>
            <div className="grid grid-cols-2 gap-2">
              {CEFR_LEVELS.map(l => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setCurrentLevel(l)}
                  className={`p-3 rounded-xl text-left transition-all ${currentLevel === l ? 'border-purple-500/60' : 'border-white/5 hover:border-white/10'}`}
                  style={{
                    background: currentLevel === l ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${currentLevel === l ? 'rgba(139,92,246,0.5)' : 'rgba(255,255,255,0.06)'}`,
                  }}>
                  <div className={`text-xl font-black ${currentLevel === l ? 'gradient-text' : 'text-white/40'}`}>{l}</div>
                  <div className="text-xs text-white/30 mt-0.5 truncate">{CEFR_DESCRIPTIONS[l].split('—')[0]}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-3 font-medium">
              Target Level {!isPro && <span className="text-yellow-400 text-xs">(Pro only: A2+)</span>}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CEFR_LEVELS.map(l => {
                const allowed = isPro || l === 'A1'
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => allowed && setTargetLevel(l)}
                    disabled={!allowed}
                    className={`p-3 rounded-xl text-left transition-all ${!allowed ? 'opacity-40 cursor-not-allowed' : ''} ${targetLevel === l ? 'border-purple-500/60' : 'border-white/5'}`}
                    style={{
                      background: targetLevel === l ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${targetLevel === l ? 'rgba(139,92,246,0.5)' : 'rgba(255,255,255,0.06)'}`,
                    }}>
                    <div className={`text-xl font-black ${targetLevel === l ? 'gradient-text' : 'text-white/40'}`}>{l}</div>
                    <div className="text-xs text-white/30 mt-0.5">{!allowed ? '🔒 Pro' : CEFR_DESCRIPTIONS[l].split('—')[0]}</div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Goal */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">⏱️ Daily Study Goal</h2>
        <div className="flex flex-wrap gap-2">
          {dailyGoalOptions.map(mins => (
            <button
              key={mins}
              type="button"
              onClick={() => setDailyGoal(mins)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all`}
              style={{
                background: dailyGoal === mins ? 'rgba(139,92,246,0.25)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${dailyGoal === mins ? 'rgba(139,92,246,0.5)' : 'rgba(255,255,255,0.06)'}`,
                color: dailyGoal === mins ? '#c4b5fd' : 'rgba(255,255,255,0.5)',
              }}>
              {mins} min
            </button>
          ))}
        </div>
        <p className="text-white/30 text-xs mt-3">Tracks your daily study time towards streak maintenance.</p>
      </div>

      {/* Save */}
      {error && <div className="grammar-error text-sm text-red-300">{error}</div>}
      {saved && (
        <div className="grammar-correction text-sm text-emerald-300">✓ Settings saved successfully!</div>
      )}

      <button
        id="save-settings-btn"
        type="submit"
        disabled={saving}
        className="px-8 py-3 rounded-xl font-bold text-sm send-btn text-white">
        {saving ? 'Saving…' : 'Save Changes'}
      </button>

      {/* Billing */}
      {isPro && (
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">💳 Billing</h2>
          <p className="text-white/50 text-sm mb-4">Manage your Pro subscription, update payment method, or cancel.</p>
          <button
            type="button"
            id="manage-billing-btn"
            onClick={handleManageBilling}
            className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white/70 hover:text-white transition-colors"
            style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            Open Billing Portal →
          </button>
        </div>
      )}
    </form>
  )
}
