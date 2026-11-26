/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: { 950: '#04050d', 900: '#070916', 850: '#0a0d1f', 800: '#0e1229', 700: '#161b3a', 600: '#20274f' },
        mist: { 50: '#f4f3ff', 100: '#e7e5fb', 200: '#cfcaf2', 300: '#aea6e6', 400: '#8b80d6' },
        lumen: '#b9a8ff',
        dawn: '#f3c9a0',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
      },
      letterSpacing: { brand: '0.42em' },
      screens: { xs: '400px' },
    },
  },
  plugins: [],
};
