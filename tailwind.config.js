/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        white: '#F5EFE6',
        night: { 950: '#000000', 900: '#080808', 850: '#0d0d0d', 800: '#151515', 700: '#1c1c1c', 600: '#262626' },
        mist: { 50: '#F5EFE6', 100: '#ebe5dc', 200: '#d6d0c6', 300: '#A5A5A5', 400: '#8a8a8a' },
        lumen: '#E8D8C3',
        dawn: '#E8D8C3',
        champagne: { DEFAULT: '#E8D8C3', soft: '#F1E6D7', deep: '#C9B497' },
        ivory: '#F5EFE6',
        ink: '#A5A5A5',
        surface: '#151515',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', 'Inter', 'system-ui', 'sans-serif'],
        brand: ['Montserrat', 'Inter', 'sans-serif'],
        cinzel: ['Cinzel', 'Georgia', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        syncopate: ['Syncopate', 'Inter', 'sans-serif'],
        bebas: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { brand: '0.5em' },
      screens: { xs: '400px' },
    },
  },
  plugins: [],
};
