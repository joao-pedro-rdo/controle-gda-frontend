import { act } from "react";
import { createRoot } from "react-dom/client";
import RowAction from "./RowAction";

jest.mock("@chakra-ui/react", () => ({
    Button: ({ children, onClick, isDisabled, colorScheme, variant, size, hasArrow, as: As = "button", ...rest }) => (
        <As onClick={onClick} disabled={isDisabled} {...rest}>{children}</As>
    ),
    Tooltip: ({ children }) => <>{children}</>,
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

test("nome acessível, ícone decorativo e texto só no celular", () => {
    const onClick = jest.fn();
    act(() => root.render(<RowAction icon="editar" label="Editar" onClick={onClick} />));
    const button = container.querySelector("button");
    expect(button.getAttribute("aria-label")).toBe("Editar");
    expect(button.querySelector("svg").getAttribute("aria-hidden")).toBe("true");
    expect(button.querySelector("span.md\\:hidden").textContent).toBe("Editar");
    act(() => button.click());
    expect(onClick).toHaveBeenCalled();
});

test("em tela de toque o texto aparece em qualquer largura", () => {
    act(() => root.render(<RowAction icon="editar" label="Editar" />));
    const { classList } = container.querySelector("button span");
    expect(classList.contains("md:hidden")).toBe(true);
    expect(classList.contains("[@media(pointer:coarse)]:inline")).toBe(true);
});

test("aria-label próprio prevalece sobre o texto visível", () => {
    act(() => root.render(<RowAction icon="excluir" label="Remover" aria-label="Remover Seção A" />));
    const button = container.querySelector("button");
    expect(button.getAttribute("aria-label")).toBe("Remover Seção A");
    expect(button.textContent).toBe("Remover");
});

test("desabilitado não quebra nem dispara", () => {
    const onClick = jest.fn();
    act(() => root.render(<RowAction icon="excluir" label="Excluir" isDisabled onClick={onClick} />));
    const button = container.querySelector("button");
    expect(button.disabled).toBe(true);
    act(() => button.click());
    expect(onClick).not.toHaveBeenCalled();
});

test("as e to passam para o botão", () => {
    const Ancora = ({ to, children, ...rest }) => <a href={to} {...rest}>{children}</a>;
    act(() => root.render(<RowAction icon="editar" label="Abrir" as={Ancora} to="/x" />));
    const a = container.querySelector("a");
    expect(a.getAttribute("href")).toBe("/x");
    expect(a.getAttribute("aria-label")).toBe("Abrir");
});
