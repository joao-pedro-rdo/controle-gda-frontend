import { format } from "date-fns";

export const BLOCK_MESSAGES = {
    INATIVO: "CADASTRO INATIVO",
    NAO_AUTORIZADO: "PESSOA NÃO AUTORIZADA",
    SEM_DONO: "VEÍCULO SEM DONO VINCULADO - procurar a S2",
    VEICULO_INATIVO: "VEÍCULO INATIVO",
    DONO_INATIVO: "DONO DO VEÍCULO ESTÁ INATIVO",
};

export function warningText(warning) {
    switch (warning.code) {
        case "SEM_SAIDA":
            return `Não foi registrada a saída da entrada de ${format(new Date(warning.since), "dd/MM 'às' HH:mm")}`;
        case "SEM_ENTRADA":
            return "Não havia entrada registrada";
        case "CPF_PENDENTE":
            return "CPF pendente no cadastro";
        case "CNH_PENDENTE":
            return "CNH do dono pendente no cadastro";
        case "NAO_MIGRADO":
            return "Cadastro antigo, ainda não vinculado a um militar";
        default:
            return warning.code;
    }
}

export const OWNER_LABELS = {
    militar: "Militar",
    permissionario: "Permissionário",
    visitante: "Visitante",
    legado: "Cadastro antigo",
};

// "2h 15min", "3 dias"
export function insideFor(since, now = new Date()) {
    const minutes = Math.max(0, Math.floor((now - new Date(since)) / 60000));
    if (minutes < 60) return `${minutes}min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ${minutes % 60}min`;
    const days = Math.floor(hours / 24);
    return days === 1 ? "1 dia" : `${days} dias`;
}

export function isOverdue(since, now = new Date()) {
    return now - new Date(since) > 24 * 3600 * 1000;
}

export const UNDO_WINDOW_MS = 10 * 60 * 1000;

export function canUndo(record, role, now = new Date()) {
    return role === "S2" || now - new Date(record.time) < UNDO_WINDOW_MS;
}
