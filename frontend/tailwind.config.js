/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luxury: {
          gold: '#C5A880',
          darkBg: '#0F0F11',
          cardBg: '#18181C',
          textMuted: '#8E8E93',
        }
      }
    },
  },
  plugins: [],
}
