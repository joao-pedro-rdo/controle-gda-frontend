import ReactDOM from "react-dom";
import { act } from "react-dom/test-utils";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import client from "../services/client";
import { AuthProvider, RequireAuth, useAuth } from "./AuthContext";

jest.mock("../services/client", () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));

// Como as telas reais: usa user.role sem conferir se há usuário.
const Screen = () => {
    const auth = useAuth();
    const navigate = useNavigate();
    return (
        <button onClick={() => auth.logout(() => navigate("/login", { replace: true }))}>
            Sair {auth.user.role}
        </button>
    );
};

const LoginStub = () => {
    const { isAuthenticated } = useAuth();
    const { state } = useLocation();
    return (
        <p>
            login {String(isAuthenticated)} {state?.from ? "com origem" : "sem origem"}
        </p>
    );
};

let container;

beforeEach(() => {
    client.get.mockResolvedValue({ data: { authenticated: true, user: { role: "S2" } } });
    container = document.createElement("div");
    document.body.appendChild(container);
});

afterEach(() => {
    act(() => {
        ReactDOM.unmountComponentAtNode(container);
    });
    container.remove();
    jest.restoreAllMocks();
});

// ReactDOM.render, como no index.js: cada setState depois de um await redesenha.
it.each([
    ["sair responde", () => Promise.resolve({})],
    ["sair falha", () => Promise.reject(new Error("sem rede"))],
])("Sair abre o login sem quebrar a tela (%s)", async (_, post) => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    client.post.mockImplementation(post);
    await act(async () => {
        ReactDOM.render(
            <MemoryRouter initialEntries={["/usuarios"]}>
                <AuthProvider>
                    <Routes>
                        <Route path="/usuarios" element={<RequireAuth><Screen /></RequireAuth>} />
                        <Route path="/login" element={<LoginStub />} />
                    </Routes>
                </AuthProvider>
            </MemoryRouter>,
            container
        );
    });
    expect(container.textContent).toBe("Sair S2");

    // Fora do act: dentro dele o React junta os setState e esconde o erro.
    global.IS_REACT_ACT_ENVIRONMENT = false;
    container.querySelector("button").click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    global.IS_REACT_ACT_ENVIRONMENT = true;

    // Sem a origem: o próximo usuário não cai na tela de quem saiu.
    expect(container.textContent).toBe("login false sem origem");
});
