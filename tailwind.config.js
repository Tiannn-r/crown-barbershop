/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fbf8f3',
          100: '#f5eee3',
          200: '#ebdcc5',
          300: '#dec4a2',
          400: '#cfa97d',
          500: '#c5a880',
          DEFAULT: '#c5a880',
          600: '#aa8b5f',
          700: '#8a6e49',
          800: '#6f573b',
          900: '#5a4631',
        },
        dark: {
          950: '#0b0d11',
          900: '#12151c',
          850: '#161a23',
          800: '#1a1f2b',
          750: '#202736',
          700: '#283144',
          600: '#39455c',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        jakarta: ['Plus Jakarta Sans', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 25px -5px rgba(197, 168, 128, 0.25)',
        'glow-sm': '0 0 15px -3px rgba(197, 168, 128, 0.2)',
        card: '0 10px 30px -10px rgba(0, 0, 0, 0.5)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.35s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
