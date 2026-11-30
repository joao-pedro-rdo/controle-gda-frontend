import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Input } from "@chakra-ui/react";
import { ICONS } from "../../icons";
import client from "../../../services/client";
import { PERSON_KINDS } from "../Person/personKinds";
import { apiErrorMessage, digitsOnly, formatCpf } from "../../../utils/validation";
import { OWNER_LABELS } from "../../../utils/access";

const MAX_SHOWN = 8;

// Escolha do dono (militar ou permissionário ativo) por nome ou CPF.
// value: { type, id } | null
const OwnerPicker = ({ value, onChange }) => {
    const [people, setPeople] = useState([]);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");

    useEffect(() => {
        let ignore = false;
        Promise.all(
            Object.entries(PERSON_KINDS).map(([type, config]) =>
                client.get(config.api).then(({ data }) =>
                    data.filter((p) => p.active).map((p) => ({
                        type,
                        id: p.id,
                        label: config.label(p),
                        completeName: p.completeName,
                        CPF: p.CPF,
                    }))
                )
            )
        )
            .then((lists) => !ignore && setPeople(lists.flat()))
            .catch((err) => !ignore && setError(apiErrorMessage(err, "Não foi possível carregar os donos.")));
        return () => {
            ignore = true;
        };
    }, []);

    const matches = useMemo(() => {
        const term = search.trim().toLowerCase();
        const digits = digitsOnly(term);
        if (term.length < 2) return [];
        return people.filter(
            (p) =>
                `${p.label} ${p.completeName}`.toLowerCase().includes(term) ||
                (digits.length >= 3 && digitsOnly(p.CPF).includes(digits))
        );
    }, [people, search]);

    const selected = value && people.find((p) => p.type === value.type && p.id === value.id);

    if (error) {
        return (
            <p className="text-danger-700 flex items-center gap-2">
                <ICONS.aviso aria-hidden="true" className="shrink-0" /> {error}
            </p>
        );
    }
    if (selected) {
        return (
            <div className="flex flex-wrap items-center gap-3 bg-gray-50 rounded-lg p-3">
                <span className="flex-1">
                    <strong>{selected.label}</strong> <Badge>{OWNER_LABELS[selected.type]}</Badge>
                    <br />
                    <span className="text-sm text-gray-600">
                        {selected.completeName} - CPF {selected.CPF ? formatCpf(selected.CPF) : "pendente"}
                    </span>
                </span>
                <Button size="sm" variant="outline" className="w-full sm:w-auto" leftIcon={<ICONS.transferir aria-hidden="true" />} onClick={() => onChange(null)}>
                    Trocar
                </Button>
            </div>
        );
    }

    return (
        <div>
            <Input
                aria-label="Buscar dono"
                placeholder="Digite o nome ou CPF do militar ou permissionário"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                bg="white"
                color="gray.900"
            />
            {search.trim().length >= 2 && (
                <ul className="mt-2 border border-gray-200 rounded-lg divide-y bg-white">
                    {matches.length === 0 && <li className="p-3 text-gray-600">Nenhum cadastro ativo encontrado</li>}
                    {matches.slice(0, MAX_SHOWN).map((p) => (
                        <li key={`${p.type}-${p.id}`}>
                            <button
                                type="button"
                                className="w-full text-left p-3 hover:bg-gray-50"
                                onClick={() => {
                                    onChange({ type: p.type, id: p.id });
                                    setSearch("");
                                }}
                            >
                                <strong>{p.label}</strong> <Badge>{OWNER_LABELS[p.type]}</Badge>
                                <span className="block text-sm text-gray-600">
                                    {p.completeName} - CPF {p.CPF ? formatCpf(p.CPF) : "pendente"}
                                </span>
                            </button>
                        </li>
                    ))}
                    {matches.length > MAX_SHOWN && (
                        <li className="p-3 text-sm text-gray-600">Mais {matches.length - MAX_SHOWN}; refine a busca</li>
                    )}
                </ul>
            )}
        </div>
    );
};

export default OwnerPicker;
