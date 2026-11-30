import { useCallback, useEffect, useRef, useState } from "react";
import client from "../services/client";
import { apiErrorMessage } from "../utils/validation";

const MODE_KEY = "guarda-modo-leitor";
// A câmera lê o mesmo código várias vezes por segundo enquanto ele está na tela.
const SAME_CODE_MS = 10000;
const MAX_RECENT = 10;

function storedMode() {
    try {
        return localStorage.getItem(MODE_KEY) === "Saída" ? "Saída" : "Entrada";
    } catch {
        return "Entrada";
    }
}

// Modo ENTRADA/SAÍDA e fila de leituras. As leituras são enviadas uma de cada
// vez, na ordem, para leituras rápidas em sequência não se perderem.
export const useAccessScanner = () => {
    const [mode, setModeState] = useState(storedMode);
    const [recent, setRecent] = useState([]);
    const [pending, setPending] = useState(0);
    const modeRef = useRef(mode);
    const lastSeenRef = useRef({ code: null, at: 0 });
    const queueRef = useRef(Promise.resolve());
    const nextKeyRef = useRef(1);

    const setMode = useCallback((value) => {
        // A leitura usa o ref: a câmera guarda uma função antiga, e o modo errado
        // registraria saída no lugar de entrada.
        modeRef.current = value;
        setModeState(value);
        try {
            localStorage.setItem(MODE_KEY, value);
        } catch {
            // sem armazenamento, só não lembra o modo
        }
    }, []);

    const push = useCallback((item) => {
        setRecent((list) => [{ ...item, uid: nextKeyRef.current++ }, ...list].slice(0, MAX_RECENT));
    }, []);

    // body: { kind, key } do QR ou { kind, id, medium: "manual" }
    const register = useCallback(
        (body) => {
            const payload = { medium: "qr", ...body, mode: modeRef.current };
            setPending((count) => count + 1);
            queueRef.current = queueRef.current.then(async () => {
                try {
                    const { data } = await client.post("/access/scan", payload);
                    push({ ...data, at: new Date() });
                } catch (error) {
                    push({
                        status: "error",
                        mode: payload.mode,
                        message: apiErrorMessage(error, "Não foi possível registrar. Leia de novo."),
                        at: new Date(),
                    });
                } finally {
                    setPending((count) => count - 1);
                }
            });
            return queueRef.current;
        },
        [push]
    );

    // Leitura de QR (já interpretada). null = código que não é do sistema.
    const scan = useCallback(
        (code) => {
            const id = code ? `${modeRef.current}:${code.kind}:${code.key}` : "invalid";
            const now = Date.now();
            const repeated = lastSeenRef.current.code === id && now - lastSeenRef.current.at < SAME_CODE_MS;
            lastSeenRef.current = { code: id, at: now };
            if (repeated) return;
            if (!code) {
                push({
                    status: "error",
                    mode: modeRef.current,
                    message: "QR Code não reconhecido. Encaminhe à S2.",
                    at: new Date(),
                });
                return;
            }
            register(code);
        },
        [push, register]
    );

    const undo = useCallback(async (item) => {
        await client.post(`/access/${item.record.target}/${item.record.id}/cancel`);
        setRecent((list) => list.map((other) => (other.uid === item.uid ? { ...other, undone: true } : other)));
        // Permite ler o mesmo código de novo logo depois de desfazer.
        lastSeenRef.current = { code: null, at: 0 };
    }, []);

    // Só para reavaliar o prazo do "Desfazer" na lista.
    const [, tick] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => tick((n) => n + 1), 30000);
        return () => clearInterval(timer);
    }, []);

    return { mode, setMode, recent, pending, scan, register, undo };
};
