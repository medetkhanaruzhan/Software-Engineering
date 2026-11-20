/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        blush: {
          50: '#fdf5f7',
          100: '#fbeef2',
        },
        plum: {
          300: '#c9a6b8',
          400: '#a8788f',
          500: '#875b6f',
          600: '#6b4757',
          700: '#4f3540',
          800: '#3a2630',
          900: '#241620',
        },
      },
    },
  },
  plugins: [],
};
