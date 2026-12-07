/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#fdfcf8",
          100: "#f8f5ed",
          200: "#eee8d8",
        },
        forest: {
          50: "#edf5f1",
          100: "#dbece4",
          700: "#265745",
          800: "#194536",
          900: "#12362b",
        },
        gold: {
          100: "#f7f1df",
          400: "#d7b66a",
          500: "#c39d48",
          600: "#b38a35",
        },
      },
    },
  },
  plugins: [],
};
