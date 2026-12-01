import { act } from "react";
import { createRoot } from "react-dom/client";
import { FormActions, FormLayout, FormSection, Span } from "./FormLayout";

jest.mock("@chakra-ui/react", () => ({
    Button: ({ children, onClick, isDisabled, type, leftIcon }) => (
        <button type={type} onClick={onClick} disabled={isDisabled}>
            {leftIcon}
            {children}
        </button>
    ),
}));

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

const render = (node) => act(() => root.render(node));
const button = (text) => [...container.querySelectorAll("button")].find((b) => b.textContent === text);

test("a coluna lateral só divide a tela quando existe", () => {
    render(<FormLayout actions={null}>x</FormLayout>);
    expect(container.firstChild.className).not.toMatch(/xl:grid-cols/);
    render(<FormLayout aside={<p>foto</p>} actions={null}>x</FormLayout>);
    expect(container.firstChild.className).toMatch(/xl:grid-cols/);
});

test("Cancelar não envia o formulário e chama onCancel", () => {
    const onCancel = jest.fn();
    const onSubmit = jest.fn((event) => event.preventDefault());
    render(
        <form onSubmit={onSubmit}>
            <FormActions onCancel={onCancel} />
        </form>
    );
    act(() => button("Cancelar").click());
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
});

test("ação extra vem antes de Cancelar, em linha própria no celular", () => {
    render(<FormActions onCancel={jest.fn()} extra={<button>QR</button>} />);
    expect([...container.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["QR", "Cancelar"]);
    expect(button("QR").parentElement.classList).toContain("w-full");
});

test("ações fixas no celular, mas não dentro de um modal", () => {
    render(<FormActions onCancel={jest.fn()} />);
    expect(container.firstChild.classList).toContain("fixed");
    render(<FormActions onCancel={jest.fn()} embedded />);
    expect(container.firstChild.classList).not.toContain("fixed");
});

test("seção com título, asterisco fora da árvore de acessibilidade e ação", () => {
    render(
        <FormSection title="Foto" icon="foto" requiredMark action={<button>ação</button>}>
            <Span span={3}>campo</Span>
        </FormSection>
    );
    expect(container.querySelector("h2").textContent).toBe("Foto*");
    expect(container.querySelector("h2 span").getAttribute("aria-hidden")).toBe("true");
    expect(button("ação")).toBeDefined();
    expect(container.querySelector(".col-span-12").className).toMatch(/lg:col-span-3/);
});
