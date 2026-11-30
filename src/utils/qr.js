import QRCode from "qrcode";
import { digitsOnly } from "./validation";

// Conteúdo dos QR codes. Os formatos de veículo e permissionário são os mesmos
// já impressos; o crachá do militar segue o mesmo padrão.
const FIELDS = {
    militar: "militar",
    permissionario: "permissionario",
    vehicle: "licensePlate",
};

export function qrPayload(kind, key) {
    return `{"${FIELDS[kind]}": ${JSON.stringify(String(key))}}`;
}

// Objeto lido do QR -> { kind, key }. Retorna null quando não reconhece.
export function parseQr(data) {
    if (!data || typeof data !== "object") return null;
    for (const [kind, field] of Object.entries(FIELDS)) {
        const value = data[field];
        if (typeof value !== "string" && typeof value !== "number") continue;
        const key = String(value).trim();
        if (!key) continue;
        // CPF antigo gravado como número perde o zero da frente.
        return { kind, key: kind === "vehicle" ? key : digitsOnly(key).padStart(11, "0") };
    }
    return null;
}

// Acumula o que o leitor físico digita. Devolve o QR quando o JSON fecha.
export function parseReaderInput(text) {
    const value = text.trim();
    if (!value.startsWith("{") || !value.endsWith("}")) return { done: false };
    try {
        return { done: true, scan: parseQr(JSON.parse(value)) };
    } catch {
        return { done: true, scan: null };
    }
}

export async function downloadQr(kind, key, name) {
    const url = await QRCode.toDataURL(qrPayload(kind, key), { width: 512 });
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name}.png`.replace(/[\\/:*?"<>|]+/g, "_");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
