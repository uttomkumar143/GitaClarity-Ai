/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#070B14',
          50: '#131C30',
          100: '#0B111D',
          200: '#070B14',
          300: '#04070D',
        },
        gold: {
          DEFAULT: '#F5C563',
          light: '#FFE6AD',
          dark: '#B98A35',
        },
        electric: {
          DEFAULT: '#22D3EE',
          light: '#67E8F9',
          dark: '#0891B2',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        sans: ['Inter', 'Noto Sans Bengali', 'system-ui', 'sans-serif'],
        bengali: ['Noto Sans Bengali', 'Noto Serif Bengali', 'sans-serif'],
        serifbn: ['Noto Serif Bengali', 'Noto Sans Bengali', 'serif'],
      },
      boxShadow: {
        glass:
          'inset 0 1px 0 0 rgba(255,255,255,0.06), 0 20px 50px -20px rgba(0,0,0,0.65)',
        'glow-gold':
          '0 0 24px rgba(245,197,99,0.35), 0 0 60px rgba(245,197,99,0.12)',
        'glow-cyan':
          '0 0 24px rgba(34,211,238,0.35), 0 0 60px rgba(34,211,238,0.12)',
        'glow-soft': '0 0 40px rgba(245,197,99,0.18)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        dash: {
          to: { strokeDashoffset: '-28' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        dash: 'dash 1.2s linear infinite',
        'spin-slow': 'spin-slow 22s linear infinite',
        'fade-up': 'fade-up 0.6s ease-out both',
      },
    },
  },
  plugins: [],
};
