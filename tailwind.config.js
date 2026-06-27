/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0F1111',
          secondary: '#565959',
          muted: '#6F7373',
        },
        amazon: {
          header: '#131921',
          navy: '#232F3E',
          cta: '#FFD814',
          orange: '#FF9900',
          link: '#007185',
          page: '#F2F3F3',
          border: '#D5D9D9',
        },
        brand: {
          DEFAULT: '#C7516B',
          dark: '#9B3A52',
          surface: '#FFF0F3',
          50: '#FFF0F3',
          100: '#FFD6E0',
          500: '#C7516B',
          600: '#9B3A52',
          700: '#7A2D40',
        },
        sage: {
          DEFAULT: '#067D62',
          light: '#E6F5F1',
        },
        surface: {
          light: '#FFFFFF',
          page: '#F2F3F3',
          muted: '#EAEDED',
          dark: '#1C2127',
        },
      },
      fontFamily: {
        sans: ['Inter_400Regular'],
        medium: ['Inter_500Medium'],
        semibold: ['Inter_600SemiBold'],
        bold: ['Inter_700Bold'],
      },
      borderRadius: {
        amazon: '8px',
      },
    },
  },
  plugins: [],
};
