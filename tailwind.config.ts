import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: 'rgba(255,255,255,0.08)',
        background: '#0a0b0f',
        foreground: '#f0f0f5',
      },
      animation: {
        'gradient-shift': 'gradientShift 12s ease infinite',
        'shimmer': 'shimmer 1.5s infinite',
        'fire-flicker': 'fireFlicker 1.5s ease-in-out infinite alternate',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
export default config
