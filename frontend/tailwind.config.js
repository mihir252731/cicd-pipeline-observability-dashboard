/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1320",
        slate: "#172235",
        mint: "#8ef0c7",
        coral: "#ff7b72",
        gold: "#f6c453",
        sky: "#6ecbff",
      },
      fontFamily: {
        sans: ["Segoe UI", "Tahoma", "Geneva", "Verdana", "sans-serif"],
      },
      boxShadow: {
        panel: "0 20px 50px rgba(7, 16, 31, 0.18)",
      },
    },
  },
  plugins: [],
};
