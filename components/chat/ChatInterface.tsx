'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { TutorResponse } from '@/lib/gemini'
import { CEFR_LEVELS, type CEFRLevel } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  tutorData?: TutorResponse
  timestamp: Date
}

interface ChatInterfaceProps {
  isPro: boolean
  initialLevel: CEFRLevel
  initialTopic?: string
  messagesUsed: number
  isDemoMode?: boolean
}

export default function ChatInterface({
  isPro,
  initialLevel,
  initialTopic,
  messagesUsed: initialUsed,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [level, setLevel] = useState<CEFRLevel>(initialLevel)
  const [messagesUsed, setMessagesUsed] = useState(initialUsed)
  const [limitReached, setLimitReached] = useState(initialUsed >= 10 && !isPro)
  const [ttsEnabled, setTtsEnabled] = useState(true)
  const [showTranslations, setShowTranslations] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const audioRef = useRef<SpeechSynthesisUtterance | null>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => { scrollToBottom() }, [messages, scrollToBottom])

  // Welcome message
  useEffect(() => {
    const welcomeData: TutorResponse = {
      german_response: initialTopic
        ? `Hallo! Heute lernen wir über "${initialTopic}". Bist du bereit?`
        : 'Hallo! Ich bin Lieselotte, deine KI-Deutschlehrerin. Wie kann ich dir heute helfen?',
      english_translation: initialTopic
        ? `Hello! Today we're learning about "${initialTopic}". Are you ready?`
        : 'Hello! I am Lieselotte, your AI German teacher. How can I help you today?',
      grammar_correction: null,
      grammar_explanation: null,
      target_vocab_highlighted: initialTopic ? [initialTopic] : ['Hallo', 'heute', 'helfen'],
      encouragement: 'Du schaffst das! (You can do it!)',
    }
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: welcomeData.german_response,
      tutorData: welcomeData,
      timestamp: new Date(),
    }])
  }, [initialTopic])

  function speakText(text: string) {
    if (!ttsEnabled || typeof window === 'undefined') return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'de-DE'
    utterance.rate = 0.85
    utterance.pitch = 1.0
    // Try to find a German voice
    const voices = window.speechSynthesis.getVoices()
    const germanVoice = voices.find(v => v.lang.startsWith('de'))
    if (germanVoice) utterance.voice = germanVoice
    audioRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  async function sendMessage() {
    if (!input.trim() || isLoading || limitReached) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    const history = messages
      .filter(m => m.id !== 'welcome')
      .map(m => ({
        role: m.role === 'user' ? 'user' : 'model' as 'user' | 'model',
        parts: m.role === 'user' ? m.content : m.tutorData?.german_response ?? m.content,
      }))

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input.trim(), history, level }),
      })

      if (res.status === 429) {
        const data = await res.json()
        setLimitReached(true)
        setIsLoading(false)
        return
      }

      if (res.status === 403) {
        const data = await res.json()
        const errorMsg: Message = {
          id: Date.now().toString() + '-err',
          role: 'assistant',
          content: data.message,
          timestamp: new Date(),
        }
        setMessages(prev => [...prev, errorMsg])
        setIsLoading(false)
        return
      }

      if (!res.ok || !res.body) throw new Error('Failed to get response')

      // Stream reading
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let aiMessageId = Date.now().toString() + '-ai'
      let fullText = ''
      let finalData: TutorResponse | null = null

      // Add placeholder AI message
      setMessages(prev => [...prev, {
        id: aiMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.chunk) {
              fullText += data.chunk
            }
            if (data.complete) {
              finalData = data.complete
              speakText(finalData?.german_response ?? '')
            }
          } catch {}
        }

        setMessages(prev => prev.map(m =>
          m.id === aiMessageId
            ? { ...m, content: fullText, tutorData: finalData ?? undefined }
            : m
        ))
      }

      setMessagesUsed(prev => prev + 1)
      if (!isPro && messagesUsed + 1 >= 10) setLimitReached(true)
    } catch (err) {
      console.error('[Chat Error]', err)
      setMessages(prev => [...prev, {
        id: Date.now().toString() + '-err',
        role: 'assistant',
        content: 'Entschuldigung, something went wrong. Please try again.',
        timestamp: new Date(),
      }])
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const allowedLevels = isPro ? CEFR_LEVELS : ['A1' as CEFRLevel]

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* ── Toolbar ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5"
        style={{ background: 'rgba(10,11,15,0.8)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>L</div>
          <div>
            <p className="font-semibold text-sm text-white">Lieselotte</p>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-xs text-white/40">AI German Tutor</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Level Selector */}
          <div className="flex items-center gap-1">
            {CEFR_LEVELS.map(l => {
              const allowed = allowedLevels.includes(l)
              return (
                <button
                  key={l}
                  onClick={() => allowed && setLevel(l)}
                  disabled={!allowed}
                  title={!allowed ? 'Upgrade to Pro' : l}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    level === l
                      ? 'text-white' : allowed
                      ? 'text-white/40 hover:text-white/70' : 'text-white/20 cursor-not-allowed'
                  }`}
                  style={{
                    background: level === l ? 'rgba(139,92,246,0.3)' : 'transparent',
                    border: level === l ? '1px solid rgba(139,92,246,0.5)' : '1px solid transparent',
                  }}>
                  {l}{!allowed && '🔒'}
                </button>
              )
            })}
          </div>

          {/* TTS Toggle */}
          <button
            onClick={() => setTtsEnabled(!ttsEnabled)}
            title={ttsEnabled ? 'Disable audio' : 'Enable audio'}
            className={`p-2 rounded-lg text-sm transition-colors ${ttsEnabled ? 'text-purple-400' : 'text-white/30'}`}>
            {ttsEnabled ? '🔊' : '🔇'}
          </button>

          {/* Translation Toggle */}
          <button
            onClick={() => setShowTranslations(!showTranslations)}
            title={showTranslations ? 'Hide translations' : 'Show translations'}
            className={`p-2 rounded-lg text-xs font-bold transition-colors ${showTranslations ? 'text-purple-400' : 'text-white/30'}`}>
            EN
          </button>

          {/* Usage counter */}
          {!isPro && (
            <span className="text-xs px-2 py-1 rounded-lg"
              style={{ background: 'rgba(255,255,255,0.05)', color: messagesUsed >= 8 ? '#f59e0b' : 'rgba(255,255,255,0.4)' }}>
              {messagesUsed}/10
            </span>
          )}
        </div>
      </div>

      {/* ── Messages ────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            showTranslation={showTranslations}
            onSpeak={() => msg.tutorData && speakText(msg.tutorData.german_response)}
          />
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>L</div>
            <div className="chat-bubble-ai px-4 py-3">
              <div className="flex gap-1.5 items-center h-5">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Paywall Overlay ──────────────────────────────────── */}
      {limitReached && (
        <div className="px-4 py-4 border-t border-white/5">
          <div className="rounded-2xl p-5 text-center"
            style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)' }}>
            <p className="text-2xl mb-2">⚡</p>
            <p className="font-bold text-white mb-1">Daily limit reached</p>
            <p className="text-white/50 text-sm mb-4">
              You&apos;ve used your 10 free messages today. Upgrade to Pro for unlimited conversations!
            </p>
            <Link href="/pricing"
              className="inline-flex px-8 py-3 rounded-xl font-bold text-sm send-btn text-white">
              Upgrade to Pro →
            </Link>
          </div>
        </div>
      )}

      {/* ── Input ───────────────────────────────────────────── */}
      {!limitReached && (
        <div className="px-4 py-4 border-t border-white/5">
          <div className="flex gap-3 items-end">
            <textarea
              ref={inputRef}
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder="Type in English or German… (Enter to send)"
              rows={1}
              className="chat-input flex-1 px-4 py-3 text-sm resize-none"
              style={{ maxHeight: '120px', overflowY: 'auto' }}
            />
            <button
              id="send-message-btn"
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="send-btn p-3 text-white flex-shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
          <p className="text-xs text-white/20 mt-2 text-center">
            Shift+Enter for new line · AI responses are in German with English tooltips
          </p>
        </div>
      )}
    </div>
  )
}

// ── MessageBubble sub-component ──────────────────────────────
interface MessageBubbleProps {
  message: Message
  showTranslation: boolean
  onSpeak: () => void
}

function MessageBubble({ message, showTranslation, onSpeak }: MessageBubbleProps) {
  const [expanded, setExpanded] = useState(false)
  const isUser = message.role === 'user'

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="chat-bubble-user px-4 py-3 max-w-sm md:max-w-lg">
          <p className="text-sm text-white">{message.content}</p>
        </div>
      </div>
    )
  }

  const { tutorData } = message

  return (
    <div className="flex gap-3 max-w-2xl">
      <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm mt-1"
        style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>L</div>

      <div className="flex-1 space-y-2">
        {/* Main German response */}
        <div className="chat-bubble-ai px-4 py-3">
          {tutorData ? (
            <>
              <p className="text-sm text-white font-medium leading-relaxed">
                {tutorData.german_response}
              </p>
              {showTranslation && tutorData.english_translation && (
                <p className="text-xs text-white/40 mt-2 italic border-t border-white/5 pt-2">
                  🇺🇸 {tutorData.english_translation}
                </p>
              )}
              {tutorData.encouragement && (
                <p className="text-xs text-purple-300/60 mt-2">✨ {tutorData.encouragement}</p>
              )}
            </>
          ) : (
            <p className="text-sm text-white/60">{message.content}</p>
          )}
        </div>

        {/* Grammar correction */}
        {tutorData?.grammar_correction && (
          <div className="grammar-error">
            <p className="text-xs font-semibold text-red-300 mb-1">✎ Grammar Note</p>
            <p className="text-xs text-red-200/80">{tutorData.grammar_correction}</p>
            {tutorData.grammar_explanation && (
              <p className="text-xs text-white/40 mt-1">{tutorData.grammar_explanation}</p>
            )}
          </div>
        )}

        {/* Vocab chips */}
        {tutorData?.target_vocab_highlighted && tutorData.target_vocab_highlighted.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {tutorData.target_vocab_highlighted.map((vocab) => (
              <span key={vocab} className="vocab-chip">📚 {vocab}</span>
            ))}
          </div>
        )}

        {/* Actions */}
        {tutorData && (
          <div className="flex items-center gap-2">
            <button
              onClick={onSpeak}
              className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1">
              🔊 <span>Listen</span>
            </button>
            <span className="text-white/10">·</span>
            <p className="text-xs text-white/20">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
