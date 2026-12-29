/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F2F6FF',
          100: '#E2ECFF',
          200: '#C4D7FF',
          500: '#1F4BB8',
          600: '#1840A6',
          700: '#0C2F8E',
        },
        navy: {
          50: '#F2F6FF',
          100: '#E2ECFF',
          200: '#C9D8FF',
          600: '#1F4BB8',
          700: '#14399D',
          800: '#0C2F8E',
          900: '#082061',
          950: '#061542',
        },
        gold: {
          50: '#FFFBEA',
          100: '#FFF3C4',
          200: '#FFE588',
          300: '#FFDA54',
          400: '#FFD028',
          500: '#FBC503',
          600: '#DBA700',
          700: '#A87D00',
          800: '#7D5B00',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
