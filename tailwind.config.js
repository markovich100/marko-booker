/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          purple: '#a855f7',
          cyan: '#06b6d4',
          pink: '#ec4899',
          green: '#10b981',
        },
        dark: {
          900: '#080b14',
          800: '#0d1117',
          700: '#111827',
          600: '#1a2035',
          500: '#1f2d4a',
          400: '#2a3a5c',
          300: '#374151',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'neon-purple': '0 0 15px rgba(168, 85, 247, 0.4)',
        'neon-cyan': '0 0 15px rgba(6, 182, 212, 0.4)',
        'neon-pink': '0 0 15px rgba(236, 72, 153, 0.4)',
        'glow': '0 0 30px rgba(168, 85, 247, 0.2)',
      }
    },
  },
  plugins: [],
}
