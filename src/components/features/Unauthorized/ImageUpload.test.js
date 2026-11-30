import { act } from "react-dom/test-utils";
import { createRoot } from "react-dom/client";
import ImageUpload from "./ImageUpload";

const mockToast = jest.fn();

// O Jest do CRA não resolve os "exports" do Chakra.
jest.mock("@chakra-ui/react", () => ({
    Box: ({ children }) => <div>{children}</div>,
    Button: ({ children, onClick }) => <button onClick={onClick}>{children}</button>,
    IconButton: ({ onClick }) => <button onClick={onClick} />,
    HStack: ({ children }) => <div>{children}</div>,
    Image: () => null,
    useToast: () => mockToast,
}));
jest.mock("./PhotoCapture", () => ({ PhotoCapture: () => null }));

let container;
let root;

beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    mockToast.mockClear();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
});

function choose(file) {
    const onFileSelect = jest.fn();
    act(() => root.render(<ImageUpload onFileSelect={onFileSelect} onImageCapture={jest.fn()} />));
    const input = container.querySelector('input[type="file"]');
    Object.defineProperty(input, "files", { value: [file] });
    act(() => {
        input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    return onFileSelect;
}

test("arquivo que não é imagem mostra toast de erro, sem selecionar", () => {
    const onFileSelect = choose({ type: "application/pdf", size: 10 });
    expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({ description: "Por favor, selecione apenas arquivos de imagem", status: "error", isClosable: true })
    );
    expect(onFileSelect).not.toHaveBeenCalled();
});

test("imagem acima de 5MB mostra toast de erro, sem selecionar", () => {
    const onFileSelect = choose({ type: "image/png", size: 5 * 1024 * 1024 + 1 });
    expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({ description: "A imagem deve ter no máximo 5MB", status: "error", isClosable: true })
    );
    expect(onFileSelect).not.toHaveBeenCalled();
});
