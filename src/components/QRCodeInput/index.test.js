import { StrictMode, act } from "react";

import { createRoot } from "react-dom/client";
import QRCodeInput, { resetCameraQueue } from "./index";

// O Jest do CRA não resolve os "exports" do Chakra.
jest.mock("@chakra-ui/react", () => ({
    Box: ({ children }) => <div>{children}</div>,
    Flex: ({ children }) => <div>{children}</div>,
    Text: ({ children }) => <p>{children}</p>,
    Button: ({ children, onClick, leftIcon }) => (
        <button onClick={onClick}>
            {leftIcon}
            {children}
        </button>
    ),
    useToast: () => mockToast,
}));

const mockToast = jest.fn();
const mockInstances = [];
// Cada teste decide como o próximo start se comporta.
let mockStartImpl = () => Promise.resolve();

jest.mock("html5-qrcode", () => ({
    Html5QrcodeSupportedFormats: { QR_CODE: 0 },
    Html5Qrcode: function Html5Qrcode() {
        const instance = {
            start: jest.fn(() => mockStartImpl()),
            stop: jest.fn(() => Promise.resolve()),
            clear: jest.fn(),
        };
        mockInstances.push(instance);
        return instance;
    },
}));

let container;
let root;

const flush = (ms = 0) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const clickSwitch = () => act(() => { container.querySelector("button").click(); });

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    mockInstances.length = 0;
    // A fila da câmera é do módulo: um teste não pode prender o seguinte.
    resetCameraQueue();
    mockStartImpl = () => Promise.resolve();
    mockToast.mockClear();
    Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: jest.fn() }, configurable: true });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

// Desmonta dentro do teste e recria a raiz para o afterEach.
const unmount = () => {
    act(() => root.unmount());
    root = createRoot(container);
};

const mount = (strict = false) => {
    const tree = <QRCodeInput onScan={jest.fn()} onError={jest.fn()} />;
    act(() => root.render(strict ? <StrictMode>{tree}</StrictMode> : tree));
};

test("desliga a câmera ao sair", async () => {
    mount();
    await flush();
    expect(mockInstances[0].start).toHaveBeenCalledTimes(1);
    unmount();
    await flush();
    expect(mockInstances[0].stop).toHaveBeenCalledTimes(1);
    expect(mockInstances[0].clear).toHaveBeenCalledTimes(1);
});

test("sair antes de abrir desliga quando abrir", async () => {
    let open;
    mockStartImpl = () => new Promise((resolve) => { open = resolve; });
    mount();
    await flush();
    expect(mockInstances[0].start).toHaveBeenCalledTimes(1);
    unmount();
    await flush();
    expect(mockInstances[0].stop).not.toHaveBeenCalled();
    await act(async () => open());
    await flush();
    expect(mockInstances[0].stop).toHaveBeenCalledTimes(1);
    expect(mockInstances[0].clear).toHaveBeenCalledTimes(1);
});

test("trocar de câmera desliga a anterior", async () => {
    mount();
    await flush();
    clickSwitch();
    await flush();
    expect(mockInstances[0].stop).toHaveBeenCalledTimes(1);
    expect(mockInstances[0].clear).toHaveBeenCalledTimes(1);
    const starts = mockInstances.reduce((n, i) => n + i.start.mock.calls.length, 0);
    expect(starts).toBe(2);
});

test("a nova câmera só abre depois de desligar a anterior", async () => {
    const order = [];
    mount();
    await flush();
    mockInstances[0].stop.mockImplementation(
        () => new Promise((r) => setTimeout(() => { order.push("stop"); r(); }, 20))
    );
    mockStartImpl = () => { order.push("start"); return Promise.resolve(); };
    clickSwitch();
    await flush(80);
    expect(order).toEqual(["stop", "start"]);
});

test("StrictMode não deixa câmera ligada", async () => {
    mount(true);
    await flush();
    unmount();
    await flush();
    const started = mockInstances.filter((i) => i.start.mock.calls.length > 0);
    expect(started.length).toBeGreaterThan(0);
    started.forEach((i) => expect(i.stop).toHaveBeenCalledTimes(1));
});

test("start que falha: não chama stop", async () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    mockStartImpl = () => Promise.reject(new Error("sem permissão"));
    mount();
    await flush();
    unmount();
    await flush();
    expect(mockInstances[0].stop).not.toHaveBeenCalled();
    errorSpy.mockRestore();
});

// Chamadas capturadas do start: [facingMode, config, onSuccess, onFailure].
const mountWith = (onScan, onError) =>
    act(() => root.render(<QRCodeInput onScan={onScan} onError={onError} showRawData />));

test("depois de trocar de câmera ou sair não há toast, onScan nem onError", async () => {
    let now = Date.now();
    const nowSpy = jest.spyOn(Date, "now").mockImplementation(() => now);
    const onScan = jest.fn();
    const onError = jest.fn();
    // Dispara os retornos da câmera fora do intervalo que segura os toasts.
    const fire = (index) => {
        const [, , onSuccess, onFailure] = mockInstances[index].start.mock.calls[0];
        [onScan, onError, mockToast].forEach((fn) => fn.mockClear());
        now += 60000;
        onSuccess('{"a":1}', '{"a":1}');
        onSuccess("lixo", "lixo");
        onFailure({ name: "Outro", message: "falha crítica" });
        return [onScan, onError, mockToast].map((fn) => fn.mock.calls.length);
    };
    try {
        mountWith(onScan, onError);
        await flush();
        // Controle: com a câmera aberta os três são chamados.
        expect(fire(0)).toEqual([2, 1, 1]);

        // A antiga fica muda mesmo com a nova já aberta.
        clickSwitch();
        await flush();
        expect(fire(1)).toEqual([2, 1, 1]);
        expect(fire(0)).toEqual([0, 0, 0]);

        unmount();
        await flush();
        expect(fire(1)).toEqual([0, 0, 0]);
    } finally {
        nowSpy.mockRestore();
    }
});

test("sair e voltar logo: a nova câmera espera a anterior desligar", async () => {
    const order = [];
    let stopped;
    mount();
    await flush();
    mockInstances[0].stop.mockImplementation(
        () => new Promise((resolve) => { stopped = () => { order.push("stop"); resolve(); }; })
    );
    mockStartImpl = () => { order.push("start"); return Promise.resolve(); };
    unmount();
    mount();
    await flush(20);
    // O stop ainda não terminou: nada abriu.
    expect(order).toEqual([]);
    await act(async () => stopped());
    await flush(20);
    expect(order).toEqual(["stop", "start"]);
});

test("sair e voltar com o start ainda pendente: espera abrir e desligar", async () => {
    const opens = [];
    mockStartImpl = () => new Promise((resolve) => opens.push(resolve));
    mount();
    await flush();
    unmount();
    mount();
    await flush(20);
    expect(opens).toHaveLength(1);
    await act(async () => opens[0]());
    await flush(20);
    expect(mockInstances[0].stop).toHaveBeenCalledTimes(1);
    expect(opens).toHaveLength(2);
    await act(async () => opens[1]());
});

test("stop que rejeita ao sair não trava a volta", async () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    mount();
    await flush();
    mockInstances[0].stop.mockImplementation(() => Promise.reject(new Error("não está rodando")));
    unmount();
    mount();
    await flush(20);
    expect(mockInstances[1].start).toHaveBeenCalledTimes(1);
    errorSpy.mockRestore();
});

test("stop que rejeita não impede a próxima câmera", async () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    mount();
    await flush();
    mockInstances[0].stop.mockImplementation(() => Promise.reject(new Error("não está rodando")));
    clickSwitch();
    await flush(20);
    expect(mockInstances[1].start).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
});

test("vários cliques durante start pendente deixam uma câmera só", async () => {
    const opens = [];
    mockStartImpl = () => new Promise((resolve) => opens.push(resolve));
    mount();
    await flush();
    clickSwitch();
    clickSwitch();
    clickSwitch();
    await flush();
    // só a primeira abriu (pendente); as demais esperam a limpeza anterior
    expect(opens).toHaveLength(1);
    await act(async () => opens[0]());
    await flush(20);
    // a segunda foi cancelada antes de abrir; a terceira abre
    await act(async () => opens.forEach((open) => open()));
    await flush(20);
    const running = mockInstances.filter((i) => i.start.mock.calls.length > i.stop.mock.calls.length);
    expect(running).toHaveLength(1);
    expect(mockInstances[0].stop).toHaveBeenCalledTimes(1);
});

test("start que falha mostra o toast de erro e chama onError uma vez", async () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("sem permissão");
    mockStartImpl = () => Promise.reject(error);
    const onError = jest.fn();
    mountWith(jest.fn(), onError);
    await flush();
    expect(mockToast).toHaveBeenCalledTimes(1);
    expect(mockToast.mock.calls[0][0].title).toBe("Erro na câmera");
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(error);
    errorSpy.mockRestore();
});
