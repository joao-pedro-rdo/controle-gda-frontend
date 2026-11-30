import { act } from "react-dom/test-utils";
import { createRoot } from "react-dom/client";
import client from "../../services/client";
import PersonPicker from "./PersonPicker";

// O Jest do CRA não resolve os "exports" do Chakra. O Modal sempre desenha os
// filhos, como o real faz durante a animação de fechar.
jest.mock("@chakra-ui/react", () => {
    const Div = ({ children }) => <div>{children}</div>;
    return {
        Button: ({ children, onClick }) => <button onClick={onClick}>{children}</button>,
        Input: ({ value, onChange }) => <input value={value} onChange={onChange} />,
        InputGroup: Div,
        InputLeftElement: Div,
        Modal: Div,
        ModalBody: Div,
        ModalCloseButton: () => null,
        ModalContent: Div,
        ModalHeader: Div,
        ModalOverlay: () => null,
    };
});
jest.mock("../VisitorImage", () => () => null);
jest.mock("../../services/client", () => ({ __esModule: true, default: { get: jest.fn() } }));

const LISTS = {
    "/militares/search": [{ id: 1, pg: "Cb", warName: "Silva", completeName: "João da Silva", CPF: "52998224725" }],
    "/permissionarios": [{ id: 2, completeName: "Maria Souza", CPF: "11144477735", active: true }],
};

let container;
let root;

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.scrollTo = () => {};
    client.get.mockImplementation((url) => Promise.resolve({ data: LISTS[url] }));
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

async function show(kind, onSelect = () => {}) {
    await act(async () => {
        root.render(
            <PersonPicker kind={kind} mode="Entrada" onClose={() => {}} onSelect={onSelect} />
        );
    });
}

describe("PersonPicker", () => {
    it.each([
        ["militar", "Cb Silva"],
        ["permissionario", "Maria Souza"],
    ])("escolhe %s e fecha sem quebrar", async (kind, name) => {
        const onSelect = jest.fn();
        await show(kind, onSelect);
        expect(document.body.textContent).toContain(name);

        const button = [...document.querySelectorAll("button")].find((b) => b.textContent === "Entrada");
        await act(async () => button.click());
        expect(onSelect).toHaveBeenCalledTimes(1);

        // A tela da Guarda fecha a janela passando kind nulo.
        await show(null);
        await show(kind === "militar" ? "permissionario" : "militar");
    });
});
