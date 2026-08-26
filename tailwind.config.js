/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F7F6F3',
        paperdim: '#EFEDE8',
        ink: '#14181F',
        inkdim: '#4B5160',
        ledger: {
          DEFAULT: '#1F3A5F',
          light: '#2E5183',
          dim: '#E7ECF3',
        },
        steel: {
          DEFAULT: '#3E6C89',
          dim: '#E9EFF1',
        },
        ai: {
          DEFAULT: '#6552A3',
          dim: '#EFEBF7',
        },
        verified: {
          DEFAULT: '#2F6B4F',
          dim: '#E7F1EC',
        },
        review: {
          DEFAULT: '#B5772F',
          dim: '#F6EDE3',
        },
        locked: {
          DEFAULT: '#8A8D93',
          dim: '#EEEEEF',
        },
        danger: {
          DEFAULT: '#A23B3B',
          dim: '#F5E9E9',
        },
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        sans: ['var(--font-plex-sans)', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 2px rgba(20,24,31,0.04), 0 8px 24px rgba(20,24,31,0.06)',
        pop: '0 12px 32px rgba(20,24,31,0.14)',
      },
      borderRadius: {
        sm2: '6px',
      },
    },
  },
  plugins: [],
}
