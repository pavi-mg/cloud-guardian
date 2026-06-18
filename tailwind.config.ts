import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary dark backgrounds
        dark: {
          900: '#0a0a1a',
          800: '#0f0f23',
          700: '#1a1a2e',
          600: '#16213e',
          500: '#1e2a4a',
        },
        // Accent colors
        electric: {
          blue: '#00d4ff',
          purple: '#7c3aed',
          cyan: '#06b6d4',
        },
        // Extended accent palette
        accent: {
          blue: '#00d4ff',
          'blue-dim': '#00a3c7',
          purple: '#7c3aed',
          'purple-dim': '#5b21b6',
          cyan: '#06b6d4',
          'cyan-dim': '#0891b2',
          green: '#10b981',
          red: '#ef4444',
          amber: '#f59e0b',
        },
      },
      backgroundImage: {
        'gradient-dark': 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.08) 100%)',
        'gradient-blue': 'linear-gradient(135deg, #00d4ff 0%, #7c3aed 100%)',
        'gradient-purple': 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)',
        'gradient-cyan': 'linear-gradient(135deg, #06b6d4 0%, #00d4ff 100%)',
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(0, 212, 255, 0.3), 0 0 40px rgba(0, 212, 255, 0.1)',
        'glow-purple': '0 0 20px rgba(124, 58, 237, 0.3), 0 0 40px rgba(124, 58, 237, 0.1)',
        'glow-cyan': '0 0 20px rgba(6, 182, 212, 0.3), 0 0 40px rgba(6, 182, 212, 0.1)',
        'glow-green': '0 0 20px rgba(16, 185, 129, 0.3), 0 0 40px rgba(16, 185, 129, 0.1)',
        'glow-red': '0 0 20px rgba(239, 68, 68, 0.3), 0 0 40px rgba(239, 68, 68, 0.1)',
        'glow-amber': '0 0 20px rgba(245, 158, 11, 0.3), 0 0 40px rgba(245, 158, 11, 0.1)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'shimmer': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
