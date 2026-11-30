import { act } from "react-dom/test-utils";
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

test("com máscara e ícone: aplica a máscara e mostra ícone decorativo", () => {
    render({ mask: "999.999.999-99", icon: "documento", defaultValue: "52998224725", inputMode: "numeric" });
    const input = container.querySelector("input");
    expect(input.value).toBe("529.982.247-25");
    expect(input.getAttribute("inputmode")).toBe("numeric");
    expect(input.className).toContain("pl-10");
    expect(container.querySelector("svg").getAttribute("aria-hidden")).toBe("true");
});
