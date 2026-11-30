import { navMenu, isActive } from "./menu";
import { ICONS } from "../icons";

const labels = (u) => navMenu(u).map((m) => m.label);
const sub = (u, l) => navMenu(u).find((m) => m.label === l).items.map((i) => i.to);

test("itens do menu por perfil", () => {
    expect(labels({ role: "S2" })).toEqual(["Home", "Usuários", "Militares", "Veículos", "Permissionários", "Agendamentos", "Relatórios", "Segurança", "Configurações"]);
    expect(labels({ role: "Guarda" })).toEqual(["Home", "Agendamentos", "Segurança", "Controle"]);
    expect(labels({ role: "SFPC" })).toEqual(["Home", "Agendamentos", "Mudar Senha"]);
    expect(labels({ role: "Scmt" })).toEqual(["Home", "Relatórios", "Mudar Senha"]);
    expect(labels({ role: "Outro" })).toEqual(["Home", "Mudar Senha"]);
});

test("subitens por perfil", () => {
    expect(sub({ role: "Guarda" }, "Agendamentos")).toEqual(["/agendamentos"]);
    expect(sub({ role: "S2" }, "Agendamentos")).toEqual(["/agendar-visitante", "/agendamentos", "/agendamentos/gerenciar"]);
});

test("todo ícone do menu existe em ICONS", () => {
    for (const role of ["S2", "Guarda", "SFPC", "Scmt", "Outro"]) {
        for (const m of navMenu({ role })) {
            expect(ICONS[m.icon]).toBeDefined();
            (m.items || []).forEach((i) => expect(ICONS[i.icon]).toBeDefined());
        }
    }
});

test("item e página usam o mesmo ícone", () => {
    const icons = {};
    navMenu({ role: "S2" }).forEach((m) => (m.items || []).forEach((i) => (icons[i.to] = i.icon)));
    expect(icons["/pessoas-nao-autorizadas"]).toBe("bloqueado");
    expect(icons["/agendar-visitante"]).toBe("agendamento");
    expect(navMenu({ role: "S2" }).find((m) => m.label === "Segurança").icon).toBe("seguranca");
});

test("item ativo: Home só na raiz; demais por igualdade ou prefixo com barra", () => {
    const [home, , militares] = navMenu({ role: "S2" });
    expect(isActive(home, "/")).toBe(true);
    expect(isActive(home, "/agendamentos")).toBe(false);
    expect(isActive(militares, "/lista-militares")).toBe(true);
    expect(isActive(militares, "/lista-militares/3")).toBe(true);
    expect(isActive(militares, "/lista-militares-x")).toBe(false);
});
