/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        aqua: {
          primary: '#20CFCB',
          secondary: '#63E6E2',
          light: '#E8FAF9',
          dark: '#123F46',
        },
        surface: {
          bg: '#F5FBFB',
          glass: 'rgba(255, 255, 255, 0.78)',
        },
        ink: {
          primary: '#183438',
          secondary: '#40575B',
        },
      },
      boxShadow: {
        aqua: '0 8px 30px rgba(32, 207, 203, 0.12)',
        'aqua-sm': '0 4px 14px rgba(32, 207, 203, 0.10)',
      },
      borderColor: {
        aqua: 'rgba(32, 207, 203, 0.18)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
