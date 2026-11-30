import { canUndo, insideFor, isOverdue, warningText } from "./access";

const now = new Date(2026, 10, 30, 12, 0);
const ago = (minutes) => new Date(now.getTime() - minutes * 60000).toISOString();

describe("access", () => {
    it("mostra há quanto tempo está dentro", () => {
        expect(insideFor(ago(5), now)).toBe("5min");
        expect(insideFor(ago(135), now)).toBe("2h 15min");
        expect(insideFor(ago(25 * 60), now)).toBe("1 dia");
        expect(insideFor(ago(72 * 60), now)).toBe("3 dias");
    });

    it("destaca acima de 24h", () => {
        expect(isOverdue(ago(23 * 60), now)).toBe(false);
        expect(isOverdue(ago(25 * 60), now)).toBe(true);
    });

    it("Guarda desfaz por 10 minutos; S2 sempre", () => {
        expect(canUndo({ time: ago(9) }, "Guarda", now)).toBe(true);
        expect(canUndo({ time: ago(11) }, "Guarda", now)).toBe(false);
        expect(canUndo({ time: ago(1000) }, "S2", now)).toBe(true);
    });

    it("avisa a saída não registrada com a data da entrada", () => {
        const since = new Date(2026, 10, 29, 8, 5).toISOString();
        expect(warningText({ code: "SEM_SAIDA", since })).toContain("29/11 às 08:05");
    });
});
