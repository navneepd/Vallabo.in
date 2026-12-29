/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        royal: {
          DEFAULT: '#1738B8',
          50: '#EEF2FF',
          100: '#DCE4FF',
          200: '#B9C9FF',
          500: '#2E52D9',
          600: '#1738B8',
          700: '#122B8F',
          800: '#0D1F69',
          900: '#081447',
        },
        cream: {
          DEFAULT: '#FAF6EE',
          50: '#FFFFFF',
          100: '#FAF6EE',
          200: '#F2EBD9',
          300: '#E6DBC2',
        },
        night: {
          bg: '#0C1326',
          surface: '#141E38',
        },
      },
      fontFamily: {
        display: ['"Fredoka"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
