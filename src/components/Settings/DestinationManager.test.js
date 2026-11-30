import { act } from "react";
import { createRoot } from "react-dom/client";
import DestinationManager from "./DestinationManager";
import { useDestinations } from "../../hooks/useDestinations";

const mockToast = jest.fn();
const mockRemove = jest.fn();

// O Jest do CRA não resolve os "exports" do Chakra.
jest.mock("@chakra-ui/react", () => ({
    useToast: () => mockToast,
    Button: ({ children, onClick, "aria-label": label }) => (
        <button onClick={onClick} aria-label={label}>{children}</button>
    ),
    Tooltip: ({ children }) => <>{children}</>,
}));
jest.mock("../../hooks/useDestinations", () => ({ useDestinations: jest.fn() }));

let container;
let root;

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    mockToast.mockClear();
    mockRemove.mockReset().mockResolvedValue({ success: true });
    window.alert = jest.fn();
    useDestinations.mockReturnValue({
        destinations: ["Seção A"],
        loading: false,
        addDestination: jest.fn().mockResolvedValue({ success: false, error: "Já existe" }),
        removeDestination: mockRemove,
        resetToDefaults: jest.fn(),
    });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

test("falha ao adicionar mostra o toast de erro e não usa window.alert", async () => {
    await act(async () => root.render(<DestinationManager />));

    const input = container.querySelector("input");
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    await act(async () => {
        setValue.call(input, "Nova seção");
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const add = [...container.querySelectorAll("button")].find((b) => b.textContent.includes("Adicionar"));
    await act(async () => add.click());

    expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({ status: "error", title: "Erro ao adicionar destino: Já existe" })
    );
    expect(window.alert).not.toHaveBeenCalled();
});

test("remover confirma, chama a remoção e tem ícone, texto e nome acessível", async () => {
    window.confirm = jest.fn(() => true);
    await act(async () => root.render(<DestinationManager />));
    const remove = container.querySelector('[aria-label="Remover destino Seção A"]');
    expect(remove.querySelector("svg").getAttribute("aria-hidden")).toBe("true");
    expect(remove.textContent).toBe("Remover destino");
    await act(async () => remove.click());
    expect(mockRemove).toHaveBeenCalledWith("Seção A");
});
