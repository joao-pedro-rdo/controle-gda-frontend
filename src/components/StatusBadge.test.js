import { act } from "react";
import { createRoot } from "react-dom/client";
import StatusBadge from "./StatusBadge";

// O Jest do CRA não resolve os "exports" do Chakra.
const mockBadge = jest.fn();
jest.mock("@chakra-ui/react", () => ({
    Badge: ({ children, ...props }) => {
        mockBadge(props);
        return <span>{children}</span>;
    },
}));

let container;
let root;

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    mockBadge.mockClear();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

test("ícone decorativo, texto e alinhamento em linha", () => {
    act(() => root.render(<StatusBadge icon="aviso" colorScheme="warning">Inativo</StatusBadge>));
    expect(container.querySelector("svg").getAttribute("aria-hidden")).toBe("true");
    expect(container.textContent).toBe("Inativo");
    expect(mockBadge).toHaveBeenCalledWith(
        expect.objectContaining({ colorScheme: "warning", display: "inline-flex", alignItems: "center", gap: "4px" })
    );
});

test("propriedades extras passam para o Badge e podem mudar o padrão", () => {
    act(() => root.render(<StatusBadge icon="ok" colorScheme="success" display="flex" px="2">Pronto</StatusBadge>));
    expect(mockBadge).toHaveBeenCalledWith(expect.objectContaining({ display: "flex", px: "2", colorScheme: "success" }));
});
