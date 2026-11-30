import { extendTheme, withDefaultColorScheme } from "@chakra-ui/react";
import tokens from "./tokens";

const { colors, fonts, radii } = tokens;

// Abaixo de 768px: alvo de toque de 44px e texto de 16px nos campos.
const mobile = "@media (max-width: 767px)";
const field = {
  field: { borderRadius: radii.field, [mobile]: { fontSize: "16px" } },
};

const theme = extendTheme(
  {
    colors,
    fonts,
    radii: { ...radii, md: radii.field },
    styles: {
      global: { body: { bg: colors.page, fontFamily: fonts.body } },
    },
    shadows: { outline: `0 0 0 3px ${colors.warning[400]}` },
    components: {
      Button: {
        baseStyle: {
          borderRadius: radii.button,
          fontWeight: 600,
          _focusVisible: {
            outline: `2px dashed ${colors.warning[400]}`,
            outlineOffset: "2px",
            boxShadow: "none",
          },
        },
        sizes: {
          sm: { [mobile]: { minH: "44px" } },
          md: { [mobile]: { minH: "44px" } },
        },
      },
      Input: { variants: { outline: field } },
      Select: { variants: { outline: field } },
      Textarea: {
        variants: {
          outline: { borderRadius: radii.field, [mobile]: { fontSize: "16px" } },
        },
      },
    },
  },
  // Sem cor padrão no Button: os de cancelar ficam cinza por não ter colorScheme.
  withDefaultColorScheme({
    colorScheme: "brand",
    components: ["Checkbox", "Radio", "Switch"],
  })
);

export default theme;
