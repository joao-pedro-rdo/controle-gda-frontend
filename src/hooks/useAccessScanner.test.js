import { act } from "react-dom/test-utils";
import { createRoot } from "react-dom/client";
import client from "../services/client";
import { useAccessScanner } from "./useAccessScanner";

jest.mock("../services/client", () => ({ __esModule: true, default: { post: jest.fn() } }));

it("placa digitada sem cadastro aparece no erro, com a placa", async () => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    client.post.mockRejectedValue({ response: { status: 404, data: { error: "Veículo não encontrado" } } });
    let scanner;
    const Probe = () => {
        scanner = useAccessScanner();
        return null;
    };
    const root = createRoot(document.createElement("div"));
    await act(async () => root.render(<Probe />));
    await act(async () => scanner.register({ kind: "vehicle", key: "ABC1D23", medium: "manual" }));

    expect(client.post).toHaveBeenCalledWith("/access/scan", {
        kind: "vehicle", key: "ABC1D23", medium: "manual", mode: "Entrada",
    });
    expect(scanner.recent[0].status).toBe("error");
    expect(scanner.recent[0].message).toMatch(/^Placa ABC1D23: /);
    await act(async () => root.unmount());
});
