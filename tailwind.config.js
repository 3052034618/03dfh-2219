/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        base: '#0F1923',
        surface: '#1A2736',
        'surface-light': '#243447',
        safe: '#00E676',
        warn: '#FFB300',
        danger: '#FF1744',
        info: '#4FC3F7',
      },
      fontFamily: {
        mono: ['"Roboto Mono"', 'monospace'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-safe': 'glowSafe 2s ease-in-out infinite',
        'glow-warn': 'glowWarn 1.5s ease-in-out infinite',
        'glow-danger': 'glowDanger 1s ease-in-out infinite',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        glowSafe: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 230, 118, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 230, 118, 0.6)' },
        },
        glowWarn: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 179, 0, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(255, 179, 0, 0.6)' },
        },
        glowDanger: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 23, 68, 0.4)' },
          '50%': { boxShadow: '0 0 50px rgba(255, 23, 68, 0.8)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
