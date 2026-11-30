import { extendTheme, withDefaultColorScheme } from "@chakra-ui/react";
import tokens from "./tokens";

const { colors, fonts, radii } = tokens;

// Abaixo de 768px: alvo de toque de 44px e texto de 16px nos campos.
const mobile = "@media (max-width: 767px)";

// Foco visível único: o contorno tracejado da regra global abaixo.
const focusOutline = `2px dashed ${colors.warning[500]}`;

const field = {
  field: {
    borderRadius: radii.field,
    // Mesma borda dos campos crus (fieldClass.js).
    borderColor: "gray.500",
    _hover: { borderColor: "gray.500" },
    [mobile]: { fontSize: "16px" },
    // Chakra pinta borda e anel de foco; mantemos a borda normal, sem anel.
    _focusVisible: {
      borderColor: "gray.500",
      boxShadow: "none",
      // Campo inválido focado mantém a borda de erro visível.
      _invalid: { borderColor: "danger.500" },
    },
  },
};
// A variável define a altura do campo, o recuo e a caixa do ícone (InputLeftElement).
const touchHeight = { [mobile]: { "--input-height": "44px" } };
const touchField = { field: touchHeight, group: touchHeight };
const touchButton = { [mobile]: { minH: "44px" } };
// O input real destes controles é invisível: o contorno vai no desenho ao lado.
const focusRing = { outline: focusOutline, outlineOffset: "2px" };
const controlFocus = { control: { _focusVisible: focusRing } };

const theme = extendTheme(
  {
    // Status do Chakra (toast, alerta, campo inválido) na nossa paleta.
    colors: {
      ...colors,
      blue: colors.brand,
      green: colors.success,
      red: colors.danger,
      orange: colors.warning,
    },
    fonts,
    radii: { ...radii, md: radii.field },
    styles: {
      global: {
        body: { fontFamily: fonts.body },
        // Todo controle focável, inclusive elementos crus fora do Chakra.
        ":is(a, button, input, select, textarea, [tabindex]:not([tabindex='-1'])):focus-visible": {
          outline: `${focusOutline} !important`,
          outlineOffset: "2px",
        },
      },
    },
    // Remove o anel sólido padrão (usado por Link, Checkbox, Radio, Switch).
    shadows: { outline: "none" },
    components: {
      Button: {
        baseStyle: { borderRadius: radii.button, fontWeight: 600 },
        sizes: { xs: touchButton, sm: touchButton, md: touchButton },
      },
      Input: { variants: { outline: field }, sizes: { sm: touchField, md: touchField, lg: touchField } },
      Select: { variants: { outline: field }, sizes: { sm: touchField, md: touchField, lg: touchField } },
      // Textarea mantém a altura padrão (já maior que 44px).
      Textarea: { variants: { outline: field.field } },
      Checkbox: { baseStyle: controlFocus },
      Radio: { baseStyle: controlFocus },
      Switch: { baseStyle: { track: { _focusVisible: focusRing } } },
    },
  },
  // Sem cor padrão no Button: os de cancelar ficam cinza por não ter colorScheme.
  withDefaultColorScheme({
    colorScheme: "brand",
    components: ["Checkbox", "Radio", "Switch"],
  })
);

export default theme;
