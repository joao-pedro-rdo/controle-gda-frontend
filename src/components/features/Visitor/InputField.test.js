import { act } from "react";
import { createRoot } from "react-dom/client";
import InputField from "./InputField";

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

const render = (props) => act(() => root.render(<InputField id="f" name="f" label="Campo" {...props} />));

test("sem máscara nem ícone: repassa props ao input e não desenha ícone", () => {
    render({ maxLength: 10, inputMode: "numeric", placeholder: "x", required: true, "data-extra": "1" });
    const input = container.querySelector("input");
    expect(input.getAttribute("maxlength")).toBe("10");
    expect(input.getAttribute("inputmode")).toBe("numeric");
    expect(input.placeholder).toBe("x");
    expect(input.required).toBe(true);
    expect(input.getAttribute("data-extra")).toBe("1");
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector("label").textContent).toBe("Campo");
});

test("required sozinho não desenha asterisco", () => {
    render({ required: true });
    expect(container.querySelector("label").textContent).toBe("Campo");
});

test("requiredMark mostra asterisco visível e fora da árvore de acessibilidade", () => {
    render({ required: true, requiredMark: true });
    const mark = container.querySelector("label span");
    expect(mark.textContent).toBe("*");
    expect(mark.getAttribute("aria-hidden")).toBe("true");
    const input = container.querySelector("input");
    expect(input.required).toBe(true);
    expect(input.hasAttribute("requiredmark")).toBe(false);
});

test("com máscara e ícone: aplica a máscara e mostra ícone decorativo", () => {
    // O react-input-mask usa findDOMNode; qualquer outro aviso é erro nosso.
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    render({ mask: "999.999.999-99", icon: "documento", defaultValue: "52998224725", inputMode: "numeric" });
    errorSpy.mock.calls.forEach(([message]) => expect(message).toMatch(/findDOMNode/));
    errorSpy.mockRestore();
    const input = container.querySelector("input");
    expect(input.value).toBe("529.982.247-25");
    expect(input.getAttribute("inputmode")).toBe("numeric");
    expect(input.className).toContain("pl-10");
    expect(container.querySelector("svg").getAttribute("aria-hidden")).toBe("true");
});
