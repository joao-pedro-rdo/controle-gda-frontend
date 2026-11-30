import { StrictMode, act } from "react";

import { createRoot } from "react-dom/client";
import QRCodeInput from "./index";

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
