import { useEffect, useMemo, useState } from "react";
import {
    Button,
    Input,
    InputGroup,
    InputLeftElement,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalOverlay,
} from "@chakra-ui/react";
import client from "../../services/client";
import { ICONS } from "../icons";
import VisitorImage from "../VisitorImage";
import { apiErrorMessage, digitsOnly, formatCpf } from "../../utils/validation";

const CONFIG = {
    militar: {
        title: "Registrar militar",
        url: "/militares/search",
        label: (p) => [p.pg, p.warName].filter(Boolean).join(" "),
        detail: (p) => [p.completeName, p.section || p.company].filter(Boolean).join(" - "),
    },
    permissionario: {
        title: "Registrar permissionário",
        url: "/permissionarios",
        label: (p) => p.completeName,
        detail: (p) => p.local || "",
    },
};

const MAX_SHOWN = 50;

// Registro manual de quem está sem o crachá.
const PersonPicker = ({ kind, mode, onClose, onSelect }) => {
    const [people, setPeople] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const config = CONFIG[kind];
    const ModeIcon = mode === "Saída" ? ICONS.saida : ICONS.entrada;

    useEffect(() => {
        if (!kind) return undefined;
        let ignore = false;
        setSearch("");
        setPeople([]);
        setError(null);
        setLoading(true);
        client
            .get(CONFIG[kind].url)
            .then(({ data }) => !ignore && setPeople(data.filter((p) => p.active !== false)))
            .catch((err) => !ignore && setError(apiErrorMessage(err, "Não foi possível carregar a lista.")))
            .finally(() => !ignore && setLoading(false));
        return () => {
            ignore = true;
        };
    }, [kind]);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        const digits = digitsOnly(term);
        // Fechando a janela (kind nulo) a lista ainda é desenhada uma vez.
        if (!config) return [];
        if (!term) return people;
        return people.filter(
            (p) =>
                `${config.label(p)} ${p.completeName}`.toLowerCase().includes(term) ||
                (digits.length >= 3 && digitsOnly(p.CPF).includes(digits))
        );
    }, [people, search, config]);

    return (
        <Modal isOpen={Boolean(kind)} onClose={onClose} size="xl" scrollBehavior="inside">
            <ModalOverlay />
            <ModalContent maxHeight="80vh">
                <ModalHeader>
                    {config?.title} - {mode?.toUpperCase()}
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody pb={6}>
                    <InputGroup mb={4}>
                        <InputLeftElement pointerEvents="none">
                            <ICONS.buscar aria-hidden="true" className="text-brand-500" />
                        </InputLeftElement>
                        <Input
                            autoFocus
                            placeholder="Buscar por nome ou CPF"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </InputGroup>
                    {loading && <p className="text-center py-6 text-gray-600">Carregando...</p>}
                    {error && (
                        <p className="text-center py-6 text-danger-600 flex items-center justify-center gap-2">
                            <ICONS.aviso aria-hidden="true" className="shrink-0" /> {error}
                        </p>
                    )}
                    {!loading && !error && filtered.length === 0 && (
                        <p className="text-center py-6 text-gray-600 flex items-center justify-center gap-2">
                            <ICONS.vazio aria-hidden="true" className="shrink-0" /> Nenhum cadastro ativo encontrado
                        </p>
                    )}
                    <ul className="space-y-2">
                        {filtered.slice(0, MAX_SHOWN).map((p) => (
                            <li key={p.id} className="flex items-center gap-3 border border-gray-200 rounded-lg p-3">
                                <VisitorImage imagePath={p.imagePath} alt={p.completeName} boxSize="56px" borderRadius="full" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold">{config.label(p)}</p>
                                    <p className="text-sm text-gray-600 truncate">{config.detail(p)}</p>
                                    <p className="text-xs text-gray-500">CPF: {p.CPF ? formatCpf(p.CPF) : "pendente"}</p>
                                </div>
                                <Button
                                    size="sm"
                                    flexShrink={0}
                                    colorScheme={mode === "Saída" ? "danger" : "success"}
                                    leftIcon={<ModeIcon aria-hidden="true" />}
                                    onClick={() => onSelect(p)}
                                >
                                    {mode}
                                </Button>
                            </li>
                        ))}
                    </ul>
                    {filtered.length > MAX_SHOWN && (
                        <p className="text-center text-sm text-gray-600 mt-3">
                            Mostrando {MAX_SHOWN} de {filtered.length}. Use a busca.
                        </p>
                    )}
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default PersonPicker;
