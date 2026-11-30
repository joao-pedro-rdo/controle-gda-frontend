// Tokens visuais gov.br. CommonJS: lido pelo Tailwind (Node) e pelo
// Chakra/Jest (via import padrão). Não use sintaxe ESM neste arquivo.
const scale = (v) => ({
  50: v[0], 100: v[1], 200: v[2], 300: v[3], 400: v[4],
  500: v[5], 600: v[6], 700: v[7], 800: v[8], 900: v[9],
});

const colors = {
  brand: scale(["#f0f5fd", "#dbe8fb", "#c5d4eb", "#5992ed", "#2670e8", "#1351b4", "#0c326f", "#0c326f", "#071d41", "#071d41"]),
  success: scale(["#f0f8ef", "#e3f5e1", "#b8dfb3", "#7fc276", "#4aa53f", "#168821", "#0f5f18", "#0f5f18", "#0f5f18", "#0a4310"]),
  danger: scale(["#fdf1ef", "#fde0db", "#f7bbb1", "#f0806e", "#e52207", "#c7200a", "#a81b08", "#8b0a03", "#8b0a03", "#5c0702"]),
  warning: scale(["#fffbea", "#fff3c4", "#ffe680", "#ffcd07", "#c2850c", "#8a5a00", "#8a5a00", "#6b4e00", "#6b4e00", "#4a3600"]),
  page: "#e6e6e6",
  cardBorder: "#9e9d9d",
};

const fontStack = 'Rawline, Raleway, "Segoe UI", sans-serif';
const fonts = { body: fontStack, heading: fontStack };

const radii = { card: "4px", field: "4px", button: "999em" };

module.exports = { colors, fonts, radii };
