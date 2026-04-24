/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        canvas: {
          bg: '#0f1117',
          panel: '#161b27',
          border: '#1e2535',
          accent: '#3b82f6',
        }
      }
    },
  },
  plugins: [],
}
