/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#00f5ff',
        secondary: '#bf00ff',
        tertiary: '#ff006e',
        background: '#0a0a0a',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Bebas Neue', 'sans-serif'],
      },
      backgroundImage: {
        'noise': "url('/noise.svg')",
      }
    },
  },
  plugins: [],
}
