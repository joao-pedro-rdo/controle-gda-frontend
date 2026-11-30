import { act } from "react-dom/test-utils";
import { createRoot } from "react-dom/client";
import DestinationManager from "./DestinationManager";
import { useDestinations } from "../../hooks/useDestinations";

const mockToast = jest.fn();

// O Jest do CRA não resolve os "exports" do Chakra.
jest.mock("@chakra-ui/react", () => ({
    useToast: () => mockToast,
}));
jest.mock("../../hooks/useDestinations", () => ({ useDestinations: jest.fn() }));

let container;
let root;

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    mockToast.mockClear();
    window.alert = jest.fn();
    useDestinations.mockReturnValue({
        destinations: ["Seção A"],
        loading: false,
        addDestination: jest.fn().mockResolvedValue({ success: false, error: "Já existe" }),
        removeDestination: jest.fn(),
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
