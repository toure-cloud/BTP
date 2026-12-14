/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Barlow Condensed', 'sans-serif'],
      },
      colors: {
        navy: { 950:'#070B14', 900:'#0F172A', 800:'#1E293B', 700:'#334155' },
        amber: { 500:'#F59E0B', 600:'#D97706' },
        concrete: { 100:'#F1F5F9', 200:'#E2E8F0', 500:'#64748B' },
      }
    }
  },
  plugins: [],
}
