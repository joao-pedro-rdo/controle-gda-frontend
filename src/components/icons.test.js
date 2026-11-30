import { ICONS } from "./icons";

test("todo conceito tem ícone", () => {
    expect(Object.keys(ICONS).length).toBeGreaterThan(40);
    Object.values(ICONS).forEach((I) => expect(typeof I).toBe("function"));
});

test("Saída e logout são diferentes", () => expect(ICONS.saida).not.toBe(ICONS.logout));
