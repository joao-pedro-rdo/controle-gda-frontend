import { last24Hours, localDateInput, localDayRange, localTimeInput, parseLocalDate } from "./dates";

describe("dates", () => {
    it("formata data e hora no fuso local", () => {
        const date = new Date(2026, 10, 26, 23, 44);
        expect(localDateInput(date)).toBe("2026-11-26");
        expect(localTimeInput(date)).toBe("23:44");
    });

    it("últimas 24 horas à noite incluem o registro que acabou de ser feito", () => {
        const now = new Date(2026, 10, 30, 22, 0, 40);
        const range = last24Hours(now);
        expect(range).toEqual({ startDate: "2026-11-29", startTime: "22:00", endDate: "2026-11-30", endTime: "22:01" });
        expect(last24Hours(new Date(2026, 10, 30, 23, 59))).toMatchObject({ endDate: "2026-12-01", endTime: "00:00" });
    });

    it("intervalo do dia local inclui um horário às 23:44", () => {
        const date = new Date(2026, 10, 26, 23, 44);
        const { from, to } = localDayRange(date);
        expect(new Date(from).getTime()).toBeLessThanOrEqual(date.getTime());
        expect(new Date(to).getTime()).toBeGreaterThan(date.getTime());
        expect(new Date(to).getTime() - new Date(from).getTime()).toBeGreaterThanOrEqual(23 * 3600 * 1000);
    });

    it("dia de campo de data é lido no fuso local, sem voltar um dia", () => {
        const date = parseLocalDate("2026-11-30");
        expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 10, 30, 0]);
        expect(localDateInput(parseLocalDate("2026-12-01"))).toBe("2026-12-01");
    });
});
