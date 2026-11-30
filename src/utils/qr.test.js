import { parseQr, parseReaderInput, qrPayload } from "./qr";

describe("qr", () => {
    it.each([
        ["militar", "52998224725"],
        ["permissionario", "11144477735"],
        ["vehicle", "ABC1D23"],
    ])("gera e lê o QR de %s", (kind, key) => {
        expect(parseQr(JSON.parse(qrPayload(kind, key)))).toEqual({ kind, key });
    });

    it("aceita os QR já impressos", () => {
        expect(qrPayload("vehicle", "ABC1D23")).toBe('{"licensePlate": "ABC1D23"}');
        expect(qrPayload("permissionario", "11144477735")).toBe('{"permissionario": "11144477735"}');
        expect(parseQr({ permissionario: 1234567890 })).toEqual({ kind: "permissionario", key: "01234567890" });
    });

    it("não reconhece outros conteúdos", () => {
        for (const value of [null, "texto", 5, {}, { outro: "x" }, { militar: "" }, { militar: {} }]) {
            expect(parseQr(value)).toBeNull();
        }
    });

    it("leitor físico: espera o JSON fechar e sinaliza inválido", () => {
        expect(parseReaderInput('{"militar": "529')).toEqual({ done: false });
        expect(parseReaderInput("095")).toEqual({ done: false });
        expect(parseReaderInput('{"militar": "52998224725"}\n')).toEqual({
            done: true,
            scan: { kind: "militar", key: "52998224725" },
        });
        expect(parseReaderInput("{militar}")).toEqual({ done: true, scan: null });
    });
});
