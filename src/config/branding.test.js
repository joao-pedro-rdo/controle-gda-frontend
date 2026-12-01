beforeEach(() => {
  jest.resetModules();
  delete window.__APP_CONFIG__;
});

test("usa título e imagens da configuração e ignora cores", () => {
  window.__APP_CONFIG__ = { title: "OM X", primaryColor: "#ff0000" };
  const { branding } = require("./branding");
  expect(branding.title).toBe("OM X");
  expect(branding).not.toHaveProperty("primaryColor");
  expect(branding).not.toHaveProperty("secondaryColor");
  expect(Object.keys(branding).sort()).toEqual(["background", "logo", "title"]);
});

test("sem configuração, o título padrão é Controle de Acesso", () => {
  const { branding } = require("./branding");
  expect(branding.title).toBe("Controle de Acesso");
  expect(branding.logo).toBe("/img/logo-padrao.svg");
  expect(branding.background).toBe("/img/fundo-padrao.svg");
});
