/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        'pulse-glow': {
          '0%, 100%': {
            textShadow:
              '0 0 30px rgba(251, 191, 36, 0.35), 0 0 60px rgba(251, 146, 60, 0.2)',
          },
          '50%': {
            textShadow:
              '0 0 50px rgba(251, 191, 36, 0.6), 0 0 90px rgba(251, 146, 60, 0.35)',
          },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.15', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
        'confetti-fall': {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: '0.6' },
        },
        'rocket-rise': {
          '0%': { transform: 'translateY(0) scaleY(1)', opacity: '1' },
          '100%': { transform: 'translateY(-46vh) scaleY(0.6)', opacity: '0.9' },
        },
      },
      animation: {
        'fade-up': 'fade-up 1s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 1.6s ease both',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        shimmer:
          'shimmer 4s linear infinite; background-size: 200% 200%',
        twinkle: 'twinkle 2.4s ease-in-out infinite',
        'confetti-fall': 'confetti-fall linear forwards',
        'rocket-rise': 'rocket-rise 0.9s cubic-bezier(0.4, 0, 1, 1) forwards',
      },
    },
  },
  plugins: [],
};
