/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#0ea5e9", // Sky Blue elegante
        secondary: "#6366f1", // Indigo para variações
        onco_bg: "#f8fafc", // White/Slate contrastado
      },
    },
  },
  plugins: [],
}
