import { extendTheme, withDefaultColorScheme } from "@chakra-ui/react";
import tokens from "./tokens";

const { colors, fonts, radii } = tokens;

// Abaixo de 768px: alvo de toque de 44px e texto de 16px nos campos.
const mobile = "@media (max-width: 767px)";

// Foco visível único: tracejado warning.400, sem o anel sólido do Chakra.
const focusRing = {
  outline: `2px dashed ${colors.warning[400]}`,
  outlineOffset: "2px",
  boxShadow: "none",
};

const field = {
  field: {
    borderRadius: radii.field,
    [mobile]: { fontSize: "16px" },
    // Chakra pinta a borda de foco; mantemos a borda normal.
    _focusVisible: {
      ...focusRing,
      borderColor: colors.cardBorder,
      // Campo inválido focado mantém a borda de erro visível.
      _invalid: { borderColor: colors.danger[500] },
    },
  },
};
const touchField = { field: { [mobile]: { h: "44px", minH: "44px" } } };
const touchButton = { [mobile]: { minH: "44px" } };
const controlFocus = { control: { _focusVisible: focusRing } };

const theme = extendTheme(
  {
    colors,
    fonts,
    radii: { ...radii, md: radii.field },
    styles: {
      global: {
        body: { fontFamily: fonts.body },
        // Todo controle focável, inclusive elementos crus fora do Chakra.
        ":is(a, button, input, select, textarea, [tabindex]:not([tabindex='-1'])):focus-visible": {
          outline: `2px dashed ${colors.warning[400]} !important`,
          outlineOffset: "2px",
        },
      },
    },
    // Remove o anel sólido padrão (usado por Link, Checkbox, Radio, Switch).
    shadows: { outline: "none" },
    components: {
      Button: {
        baseStyle: { borderRadius: radii.button, fontWeight: 600, _focusVisible: focusRing },
        sizes: { xs: touchButton, sm: touchButton, md: touchButton },
      },
      Input: { variants: { outline: field }, sizes: { sm: touchField, md: touchField, lg: touchField } },
      Select: { variants: { outline: field }, sizes: { sm: touchField, md: touchField, lg: touchField } },
      // Textarea mantém a altura padrão (já maior que 44px).
      Textarea: { variants: { outline: field.field } },
      Checkbox: { baseStyle: controlFocus },
      Radio: { baseStyle: controlFocus },
      Switch: { baseStyle: { track: { _focusVisible: focusRing } } },
      Link: { baseStyle: { _focusVisible: focusRing } },
    },
  },
  // Sem cor padrão no Button: os de cancelar ficam cinza por não ter colorScheme.
  withDefaultColorScheme({
    colorScheme: "brand",
    components: ["Checkbox", "Radio", "Switch"],
  })
);

export default theme;
