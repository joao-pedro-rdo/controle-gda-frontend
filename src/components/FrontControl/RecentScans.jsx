import { format } from "date-fns";
import { Badge, Button } from "@chakra-ui/react";
import { BLOCK_MESSAGES } from "../../utils/access";

function statusBadge(item) {
    if (item.undone) return ["gray", "Desfeito"];
    if (item.status === "registered") return item.mode === "Saída" ? ["red", "Saída"] : ["green", "Entrada"];
    if (item.status === "repeated") return ["gray", "Repetido"];
    return ["orange", "Não registrado"];
}

// Últimas 10 leituras desta tela, com "Desfazer".
const RecentScans = ({ items, onUndo, canUndoItem }) => {
    if (items.length === 0) return null;
    return (
        <section className="w-full bg-white border border-gray-200 rounded-xl shadow-sm p-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Últimas leituras</h2>
            <ul className="divide-y divide-gray-200">
                {items.map((item) => {
                    const [color, label] = statusBadge(item);
                    return (
                        <li key={item.uid} className="py-2 flex items-center gap-3">
                            <span className="text-sm text-gray-600 tabular-nums">{format(item.at, "HH:mm:ss")}</span>
                            <Badge colorScheme={color}>{label}</Badge>
                            <span className="flex-1 min-w-0 truncate text-sm text-gray-900">
                                {item.subject
                                    ? `${item.subject.name}${item.owner ? ` (${item.owner.name})` : ""}`
                                    : item.message}
                                {item.status === "blocked" && ` - ${BLOCK_MESSAGES[item.reason]}`}
                                {item.status === "registered" && item.warnings?.length > 0 && " ⚠️"}
                            </span>
                            {canUndoItem(item) && (
                                <Button size="xs" variant="outline" onClick={() => onUndo(item)}>
                                    Desfazer
                                </Button>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
};

export default RecentScans;
