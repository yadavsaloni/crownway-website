/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EDF6FF',
          100: '#D6EBFF',
          200: '#ADD6FF',
          500: '#0A78F5',
          600: '#0066E6',
          700: '#004EB3',
        },
        navy: {
          50: '#F2F6FC',
          100: '#E1E9F5',
          200: '#C3D2E8',
          600: '#163156',
          700: '#122847',
          800: '#10223D',
          900: '#0B1628',
          950: '#071120',
        },
        gold: {
          50: '#FFF9E6',
          100: '#FFF0BF',
          200: '#FFE080',
          300: '#FFD659',
          400: '#FFD043',
          500: '#F5B800',
          600: '#D99B00',
          700: '#A67200',
          800: '#805700',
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
