// Itens do menu por perfil. `icon` é uma chave de ICONS. O logout não entra aqui.
export const navMenu = (user) => {
    const role = user.role;
    const is = (...roles) => roles.includes(role);
    const menu = [{ label: "Home", icon: "home", to: "/" }];

    if (is("S2")) {
        menu.push({
            label: "Usuários",
            icon: "usuarios",
            items: [
                { label: "Gerenciar Usuários", icon: "usuarios", to: "/usuarios" },
                { label: "Mudar Senha", icon: "senha", to: "/mudarSenha" },
            ],
        });
        menu.push({
            label: "Militares",
            icon: "militar",
            items: [
                { label: "Cadastrar Militar", icon: "novo", to: "/militares" },
                { label: "Listar Militares", icon: "buscar", to: "/lista-militares" },
            ],
        });
        menu.push({
            label: "Veículos",
            icon: "veiculo",
            items: [
                { label: "Cadastrar Veículo", icon: "novo", to: "/veiculos" },
                { label: "Listar Veículos", icon: "buscar", to: "/lista-veiculos" },
            ],
        });
    }

    if (is("S2")) {
        menu.push({
            label: "Permissionários",
            icon: "permissionario",
            items: [
                { label: "Cadastrar Permissionário", icon: "novo", to: "/permissionarios" },
                { label: "Listar Permissionários", icon: "buscar", to: "/lista-permissionarios" },
            ],
        });
    }

    if (is("Guarda", "SFPC", "S2")) {
        const items = [];
        if (is("S2", "SFPC")) items.push({ label: "Agendar Visitante", icon: "agendamento", to: "/agendar-visitante" });
        items.push({ label: "Agendamentos do Dia", icon: "data", to: "/agendamentos" });
        if (is("S2")) items.push({ label: "Gerenciar Agendamentos", icon: "agendamento", to: "/agendamentos/gerenciar" });
        menu.push({ label: "Agendamentos", icon: "agendamento", items });
    }

    if (is("S2", "Scmt")) {
        menu.push({
            label: "Relatórios",
            icon: "relatorio",
            items: [
                { label: "Relatório Entrada e Saída", icon: "relatorio", to: "/relatorio" },
                { label: "Relatório de Veículos", icon: "veiculo", to: "/relatorio-veiculos" },
            ],
        });
    }

    if (is("S2", "Guarda")) {
        menu.push({
            label: "Segurança",
            icon: "seguranca",
            items: [{ label: "Pessoas Não Autorizadas", icon: "bloqueado", to: "/pessoas-nao-autorizadas" }],
        });
    }

    if (is("Guarda")) menu.push({ label: "Controle", icon: "leitor", to: "/guarda" });
    if (is("S2")) menu.push({ label: "Configurações", icon: "configuracoes", to: "/configuracoes" });
    if (!is("Guarda", "S2")) menu.push({ label: "Mudar Senha", icon: "senha", to: "/mudarSenha" });

    return menu;
};

const matches = (to, pathname) => {
    if (to === "/") return pathname === "/";
    return pathname === to || pathname.startsWith(`${to}/`);
};

// Ativo: a própria rota, ou qualquer rota dos subitens.
export const isActive = (item, pathname) =>
    item.to ? matches(item.to, pathname) : (item.items || []).some((i) => matches(i.to, pathname));
