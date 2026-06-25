/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FFF5F7',
          100: '#FFE8ED',
          200: '#FFD1DC',
          300: '#FFB3C4',
          400: '#FF8FA8',
          500: '#E86B8A',
          600: '#D14F72',
          700: '#B33D5C',
          800: '#8F3149',
          900: '#6B2537',
        },
        sage: {
          50: '#F4F7F4',
          100: '#E8EFE8',
          200: '#D1E0D1',
          300: '#A8C5A8',
          400: '#7FA87F',
          500: '#5C8A5C',
          600: '#4A704A',
          700: '#3A583A',
          800: '#2D442D',
          900: '#1F2F1F',
        },
        surface: {
          light: '#FFFBFC',
          dark: '#1A1215',
        },
      },
      fontFamily: {
        sans: ['System'],
        display: ['System'],
      },
    },
  },
  plugins: [],
};
