const fs = require("fs");
const path = require("path");

test("cartões das tabelas só valem na tela abaixo de 768px", () => {
    const css = fs.readFileSync(path.join(__dirname, "..", "index.css"), "utf8");
    expect(css).toMatch(/@media screen and \(max-width: 767px\)[\s\S]*\.tabela-cartoes/);
    expect(css.indexOf(".tabela-cartoes")).toBeGreaterThan(css.indexOf("@media screen and (max-width: 767px)"));
    const bloco = css.slice(css.indexOf("@media screen and (max-width: 767px)"));
    expect(bloco).not.toMatch(/\.tabela-cartoes td\s*\{[^}]*display:\s*flex/);
    expect(bloco).toMatch(/td\[data-label\]\s*\{[^}]*position:\s*relative/);
    expect(bloco).toMatch(/td\[data-label\]::before\s*\{[^}]*position:\s*absolute/);
    expect(bloco).not.toMatch(/#[0-9a-f]{6}/i);
});
