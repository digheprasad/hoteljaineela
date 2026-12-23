/** @type {import('tailwindcss').Config} */
export default {
  content: ['./web/index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#171612',
        paper: '#f5f0e7',
        saffron: '#dcae62',
        olive: '#67705a',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
