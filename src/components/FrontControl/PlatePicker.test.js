import { act, Simulate } from "react-dom/test-utils";
import { createRoot } from "react-dom/client";
import PlatePicker from "./PlatePicker";

// O Jest do CRA não resolve os "exports" do Chakra.
jest.mock("@chakra-ui/react", () => {
    const Div = ({ children }) => <div>{children}</div>;
    return {
        Button: ({ children, onClick, type, isDisabled }) => (
            <button type={type} onClick={onClick} disabled={isDisabled}>{children}</button>
        ),
        FormControl: Div,
        FormLabel: Div,
        Input: ({ value, onChange }) => <input value={value} onChange={onChange} />,
        Modal: Div,
        ModalBody: Div,
        ModalCloseButton: () => null,
        ModalContent: ({ children, onSubmit }) => <form onSubmit={onSubmit}>{children}</form>,
        ModalFooter: Div,
        ModalHeader: Div,
        ModalOverlay: () => null,
    };
});

let container;
let root;

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

const show = (isOpen, onSubmit) =>
    act(() => root.render(<PlatePicker isOpen={isOpen} mode="Entrada" onClose={() => {}} onSubmit={onSubmit} />));
const type = (value) => act(() => Simulate.change(container.querySelector("input"), { target: { value } }));
const submit = () => act(() => Simulate.submit(container.querySelector("form")));

it("envia a placa sem hífen, espaço e minúsculas", () => {
    const onSubmit = jest.fn();
    show(true, onSubmit);
    type(" abc-1d23 ");
    submit();
    expect(onSubmit).toHaveBeenCalledWith("ABC1D23");
});

it("não envia placa vazia", () => {
    const onSubmit = jest.fn();
    show(true, onSubmit);
    type(" - ");
    expect(container.querySelector("button[type=submit]").disabled).toBe(true);
    submit();
    expect(onSubmit).not.toHaveBeenCalled();
});

it("abre vazio da próxima vez", () => {
    show(true, () => {});
    type("ABC1D23");
    show(false, () => {});
    show(true, () => {});
    expect(container.querySelector("input").value).toBe("");
});
