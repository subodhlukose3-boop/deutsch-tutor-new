import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AppNav from '@/components/layout/AppNav'
import DemoNav from '@/components/layout/DemoNav'

const isDemoMode =
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://your-project.supabase.co'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (isDemoMode) {
    return (
      <div className="min-h-screen" style={{ background: '#0a0b0f' }}>
        <DemoNav />
        <main className="pt-16">{children}</main>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-screen" style={{ background: '#0a0b0f' }}>
      <AppNav user={user} />
      <main className="pt-16">{children}</main>
    </div>
  )
}
