import { act } from "react";
import { createRoot } from "react-dom/client";
import AccessModeToggle from "./AccessModeToggle";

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

const render = (mode, onChange = jest.fn()) =>
    act(() => root.render(<AccessModeToggle mode={mode} onChange={onChange} />));

const radios = () => Array.from(container.querySelectorAll('[role="radio"]'));

test("uma pílula só: lado esquerdo e direito unidos, como no alternador do leitor", () => {
    render("Entrada");
    const [entrada, saida] = radios();
    expect(entrada.classList).toContain("rounded-l-full");
    expect(saida.classList).toContain("rounded-r-full");
    expect(container.querySelector('[role="radiogroup"]').className).not.toMatch(/gap-/);
});

test.each([
    ["Entrada", ["true", "false"], "success"],
    ["Saída", ["false", "true"], "danger"],
])("modo %s: marca o botão e pinta as duas bordas com a cor do modo", (mode, checked, color) => {
    render(mode);
    expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual(checked);
    radios().forEach((r) => expect(r.classList).toContain(`border-${color}-500`));
    const selected = radios().find((r) => r.getAttribute("aria-checked") === "true");
    expect(selected.classList).toContain(`bg-${color}-500`);
});

test("cada lado tem ícone e texto, e clicar troca o modo", () => {
    const onChange = jest.fn();
    render("Entrada", onChange);
    expect(radios().map((r) => r.textContent)).toEqual(["Entrada", "Saída"]);
    radios().forEach((r) => expect(r.querySelector('svg[aria-hidden="true"]')).not.toBeNull());
    act(() => radios()[1].click());
    expect(onChange).toHaveBeenCalledWith("Saída");
});
