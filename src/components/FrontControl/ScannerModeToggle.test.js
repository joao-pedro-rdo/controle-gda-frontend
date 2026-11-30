import { act } from "react";
import { createRoot } from "react-dom/client";
import ScannerModeToggle from "./ScannerModeToggle";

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

const render = (useCameraScanner, onChange) =>
    act(() => root.render(<ScannerModeToggle useCameraScanner={useCameraScanner} onChange={onChange} />));

const radios = () => Array.from(container.querySelectorAll('[role="radio"]'));

test("mostra as duas formas de leitura com a atual marcada", () => {
    render(false, jest.fn());
    expect(container.querySelector('[role="radiogroup"]').getAttribute("aria-label")).toBe("Forma de leitura");
    expect(radios().map((r) => r.textContent)).toEqual(["Leitor físico", "Câmera"]);
    expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual(["true", "false"]);
});

test("a câmera marcada acompanha a propriedade", () => {
    render(true, jest.fn());
    expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true"]);
});

test("clicar chama onChange e tira o foco do botão", () => {
    const onChange = jest.fn();
    render(false, onChange);
    const [, camera] = radios();
    act(() => camera.focus());
    expect(document.activeElement).toBe(camera);
    act(() => camera.click());
    expect(onChange).toHaveBeenCalledWith(true);
    expect(document.activeElement).not.toBe(camera);
});

test("clicar em Leitor físico chama onChange(false)", () => {
    const onChange = jest.fn();
    render(true, onChange);
    act(() => radios()[0].click());
    expect(onChange).toHaveBeenCalledWith(false);
});
