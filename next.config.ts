import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    // Silence Supabase-related dynamic server usage warnings
  },
  // Allow Stripe webhook raw body parsing
  serverExternalPackages: ['stripe'],
}

export default nextConfig
