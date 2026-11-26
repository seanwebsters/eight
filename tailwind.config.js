/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Night palette: deep midnight surfaces, soft moonlight accents.
        black: '#050810',
        white: '#F2F4FA',
        night: { 950: '#050810', 900: '#080C18', 850: '#0B1020', 800: '#10172A', 700: '#172036', 600: '#1F2A44' },
        mist: { 50: '#F2F4FA', 100: '#E3E8F4', 200: '#C9D1E6', 300: '#98A2B8', 400: '#7A849C' },
        lumen: '#D9E2F8',
        dawn: '#D9E2F8',
        champagne: { DEFAULT: '#D9E2F8', soft: '#E9EEFB', deep: '#A9B7DC' },
        moon: { DEFAULT: '#D9E2F8', soft: '#E9EEFB', deep: '#A9B7DC' },
        ivory: '#F2F4FA',
        ink: '#98A2B8',
        surface: '#10172A',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', 'Inter', 'system-ui', 'sans-serif'],
        brand: ['Montserrat', 'Inter', 'sans-serif'],
        cinzel: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter Tight"', 'Inter', 'sans-serif'],
        cormorant: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter Tight"', 'Inter', 'sans-serif'],
        syncopate: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter Tight"', 'Inter', 'sans-serif'],
        bebas: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter Tight"', 'Inter', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { brand: '0.5em' },
      screens: { xs: '400px' },
    },
  },
  plugins: [],
};
