/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        earth: {
          clay: "#8a4b2f",
          ember: "#c9834e",
          sand: "#f7efe0",
          moss: "#365341",
          bark: "#2d231a",
        },
      },
      boxShadow: {
        float: "0 25px 80px rgba(55, 37, 21, 0.12)",
      },
    },
  },
  plugins: [],
};
