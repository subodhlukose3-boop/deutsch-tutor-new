import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatRelativeDate(date: Date | string): string {
  const d = new Date(date)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  return formatDate(d)
}

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2'] as const
export type CEFRLevel = typeof CEFR_LEVELS[number]

export const CEFR_DESCRIPTIONS: Record<CEFRLevel, string> = {
  A1: 'Beginner — Basic phrases and expressions',
  A2: 'Elementary — Simple communication',
  B1: 'Intermediate — Clear everyday language',
  B2: 'Upper Intermediate — Complex topics',
}

export const CEFR_COLORS: Record<CEFRLevel, string> = {
  A1: 'from-emerald-500 to-teal-500',
  A2: 'from-blue-500 to-cyan-500',
  B1: 'from-violet-500 to-purple-500',
  B2: 'from-orange-500 to-amber-500',
}
