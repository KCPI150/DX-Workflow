/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        panel: '0 18px 40px rgba(22, 28, 45, 0.16)',
        node: '0 12px 28px rgba(27, 38, 59, 0.16)',
      },
      colors: {
        ink: '#111827',
        sand: '#f7f8fa',
        ember: '#4A6BFE',
        moss: '#10B981',
        rust: '#EF4444',
        steel: '#6B7280',
      },
      fontFamily: {
        sans: ['Inter', '"Segoe UI"', 'sans-serif'],
        display: ['Inter', '"Segoe UI"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', '"SFMono-Regular"', 'monospace'],
      },
    },
  },
  plugins: [],
};
