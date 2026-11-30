import theme from "./index";
import tokens from "./tokens";

// O Jest do CRA não resolve os "exports" do Chakra: basta o objeto do tema.
jest.mock("@chakra-ui/react", () => ({
    extendTheme: (config) => config,
    withDefaultColorScheme: () => ({}),
}));

const { colors } = tokens;
const mobile = "@media (max-width: 767px)";

test("cores de status do Chakra usam a paleta gov.br", () => {
    expect(theme.colors.blue).toBe(colors.brand);
    expect(theme.colors.green).toBe(colors.success);
    expect(theme.colors.red).toBe(colors.danger);
    expect(theme.colors.orange).toBe(colors.warning);
    // Só no Chakra: os tokens (e o Tailwind) não ganham essas escalas.
    ["blue", "green", "red", "orange"].forEach((name) => expect(colors[name]).toBeUndefined());
});

test("campos com borda gray.500, sem anel e com borda de erro no foco", () => {
    const { Input, Select, Textarea } = theme.components;
    [Input.variants.outline.field, Select.variants.outline.field, Textarea.variants.outline].forEach((style) => {
        expect(style.borderColor).toBe("gray.500");
        expect(style._hover.borderColor).toBe("gray.500");
        expect(style._focusVisible.boxShadow).toBe("none");
        expect(style._focusVisible.outline).toBeUndefined();
        expect(style._focusVisible._invalid.borderColor).toBe("danger.500");
    });
});

test("campo e ícone do grupo têm 44px no celular", () => {
    ["sm", "md", "lg"].forEach((size) => {
        const { field, group } = theme.components.Input.sizes[size];
        expect(field[mobile]["--input-height"]).toBe("44px");
        expect(group[mobile]["--input-height"]).toBe("44px");
        expect(theme.components.Select.sizes[size].field[mobile]["--input-height"]).toBe("44px");
    });
});

test("foco visível vem só da regra global, em warning.500", () => {
    const [[selector, rule]] = Object.entries(theme.styles.global).filter(([key]) => key.includes("focus-visible"));
    expect(selector).toContain("button");
    expect(rule.outline).toBe(`2px dashed ${colors.warning[500]} !important`);
    expect(theme.components.Button.baseStyle._focusVisible).toBeUndefined();
    expect(theme.components.Link).toBeUndefined();
    expect(theme.shadows.outline).toBe("none");
});
