import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          bg: '#f5f0e8',
          surface: '#ede7d9',
          'surface-2': '#e0d8c8',
          border: '#c8b99a',
          text: '#2c2416',
          muted: '#6b5a3e',
          'green-deep': '#1a3d2b',
          green: '#2d6a4f',
          'green-light': '#52b788',
          brown: '#7c5c3a',
          'brown-light': '#a07850',
          accent: '#d4a853',
          danger: '#8b3a3a',
        },
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
        body: ['var(--font-crimson)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}

export default config
