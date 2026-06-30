/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: {
          50:  '#fffdf0',
          100: '#fef9d7',
          200: '#fef0a0',
          300: '#fde267',
          400: '#fcd034',
          500: '#f5b800',
          600: '#d49700',
          700: '#a87500',
          800: '#7c5500',
          900: '#503700',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(245, 184, 0, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(245, 184, 0, 0.6)' },
        },
      },
    },
  },
  plugins: [],
}
