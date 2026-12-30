/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Telugu', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'Noto Sans Telugu', 'sans-serif'],
        telugu: ['Noto Sans Telugu', 'Inter', 'sans-serif'],
      },
      colors: {
        clinical: {
          50: '#f3f6fb',
          100: '#e5ecf5',
          200: '#cdd9e8',
          600: '#475569',
          800: '#1e293b',
          900: '#0f172a',
        },
        med: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          900: '#102a49',
          950: '#0c1e35',
        },
        sos: {
          50: '#fef3f2',
          100: '#fee4e2',
          700: '#b42318',
          800: '#912018',
        },
      },
    },
  },
  plugins: [],
};
