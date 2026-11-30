const { colors, fonts } = require("./tokens");

// Luminância relativa e razão de contraste WCAG 2.1 entre dois hex.
function luminance(hex) {
  const v = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test.each(["brand", "success", "danger"])("%s: texto legível", (n) => {
  expect(contrast(colors[n][500], "#ffffff")).toBeGreaterThanOrEqual(4.5);
  expect(contrast(colors[n][600], "#ffffff")).toBeGreaterThanOrEqual(4.5);
});
test.each(["brand", "success", "danger", "warning"])("%s: selo legível", (n) =>
  expect(contrast(colors[n][800], colors[n][100])).toBeGreaterThanOrEqual(4.5)
);
test("contorno de foco com 3:1 sobre o fundo da página", () =>
  expect(contrast(colors.warning[500], colors.page)).toBeGreaterThanOrEqual(3)
);
test("azul gov.br", () => expect(colors.brand[500]).toBe("#1351b4"));
test("fonte", () => expect(fonts.body).toMatch(/^Rawline, Raleway/));
