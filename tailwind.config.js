const { colors, fonts, radii } = require("./src/theme/tokens");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors,
      // Cartões e painéis com o mesmo raio, seja qual for a classe usada.
      borderRadius: { md: radii.card, lg: radii.card, xl: radii.card },
      fontFamily: { sans: [fonts.body] },
    },
  },
  plugins: [],
};
