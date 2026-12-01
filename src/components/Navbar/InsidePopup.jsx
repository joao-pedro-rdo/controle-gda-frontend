import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import {
    Badge,
    Button,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalOverlay,
    Table,
    Tbody,
    Td,
    Th,
    Thead,
    Tr,
    useToast,
} from "@chakra-ui/react";
import { useAuth } from "../../context/AuthContext";
import client from "../../services/client";
import { ICONS } from "../icons";
import StatusBadge from "../StatusBadge";
import VisitorImage from "../VisitorImage";
import { insideFor, isOverdue, OWNER_LABELS } from "../../utils/access";
import { apiErrorMessage } from "../../utils/validation";

const CONFIG = {
    militares: {
        title: "Militares na OM",
        icon: "militar",
        url: "/access/inside/militares",
        target: "person",
        text: (row) => `${row.name} ${row.section || ""}`,
    },
    vehicles: {
        title: "Veículos na OM",
        icon: "veiculo",
        url: "/access/inside/vehicles",
        target: "vehicle",
        text: (row) => `${row.licensePlate} ${row.ownerName || ""} ${row.carModel}`,
    },
};

// Quem (militares) ou o que (veículos) está dentro agora.
const InsidePopup = ({ kind, onClose }) => {
    const auth = useAuth();
    const toast = useToast();
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [confirming, setConfirming] = useState(null);
    const [saving, setSaving] = useState(false);
    const config = CONFIG[kind];
    const TitleIcon = ICONS[config?.icon];
    const canClose = ["Guarda", "S2"].includes(auth.user.role);

    const load = useCallback(async () => {
        if (!kind) return;
        setLoading(true);
        setError(null);
        try {
            const { data } = await client.get(CONFIG[kind].url);
            setRows(data);
        } catch (err) {
            setRows([]);
            setError(apiErrorMessage(err, "Não foi possível carregar a lista."));
        } finally {
            setLoading(false);
        }
    }, [kind]);

    useEffect(() => {
        setRows([]);
        setSearch("");
        setConfirming(null);
        load();
    }, [load]);

    const closeRecord = async (row) => {
        setSaving(true);
        try {
            await client.post(`/access/${config.target}/${row.id}/close`);
            toast({ title: "Saída registrada", status: "success", duration: 3000, isClosable: true });
        } catch (err) {
            toast({
                title: "Não foi possível dar baixa",
                description: apiErrorMessage(err, "Tente novamente."),
                status: "error",
                duration: 5000,
                isClosable: true,
            });
        }
        setSaving(false);
        setConfirming(null);
        load();
    };

    const term = search.trim().toLowerCase();
    const shown = config ? rows.filter((row) => config.text(row).toLowerCase().includes(term)) : [];

    const action = (row) => {
        // Carro de visitante (id null) sai junto com a visita.
        if (!canClose || row.id === null) return null;
        if (confirming !== row.id) {
            return (
                <Button size="xs" variant="outline" leftIcon={<ICONS.saida aria-hidden="true" />} onClick={() => setConfirming(row.id)}>
                    Dar baixa
                </Button>
            );
        }
        return (
            <span className="inline-flex flex-wrap gap-2">
                <Button size="xs" colorScheme="danger" isLoading={saving} leftIcon={<ICONS.saida aria-hidden="true" />} onClick={() => closeRecord(row)}>
                    Confirmar
                </Button>
                <Button size="xs" leftIcon={<ICONS.cancelar aria-hidden="true" />} onClick={() => setConfirming(null)}>
                    Cancelar
                </Button>
            </span>
        );
    };

    const since = (row) => {
        const overdue = isOverdue(row.time);
        return (
            <>
                <div className="whitespace-nowrap">{format(new Date(row.time), "dd/MM/yyyy HH:mm")}</div>
                <StatusBadge icon={overdue ? "aviso" : "horario"} colorScheme={overdue ? "warning" : "success"}>
                    há {insideFor(row.time)}
                </StatusBadge>
            </>
        );
    };

    return (
        <Modal isOpen={Boolean(kind)} onClose={onClose} size="4xl" scrollBehavior="inside">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader display="flex" alignItems="center" gap={2} pr={12}>
                    {TitleIcon && <TitleIcon aria-hidden="true" className="shrink-0 text-brand-500" />}
                    {config?.title} <Badge fontSize="md">{rows.length}</Badge>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody pb={6}>
                    <div className="flex gap-3 mb-4">
                        <Input placeholder="Buscar" value={search} onChange={(event) => setSearch(event.target.value)} />
                        <Button flexShrink={0} leftIcon={<ICONS.trocarCamera aria-hidden="true" />} onClick={load} isLoading={loading}>
                            Atualizar
                        </Button>
                    </div>
                    {error && (
                        <p className="text-danger-600 py-4 text-center flex items-center justify-center gap-2">
                            <ICONS.aviso aria-hidden="true" className="shrink-0" /> {error}
                        </p>
                    )}
                    {!loading && !error && shown.length === 0 && (
                        <p className="text-gray-600 py-4 text-center flex items-center justify-center gap-2">
                            <ICONS.vazio aria-hidden="true" className="shrink-0" /> Nenhum registro dentro da OM
                        </p>
                    )}
                    {shown.length > 0 && (
                        <div className="overflow-x-auto">
                            <Table size="sm" className="tabela-cartoes">
                                <Thead>
                                    {kind === "militares" ? (
                                        <Tr>
                                            <Th>Foto</Th>
                                            <Th>Militar</Th>
                                            <Th>Seção</Th>
                                            <Th>Entrada</Th>
                                            <Th />
                                        </Tr>
                                    ) : (
                                        <Tr>
                                            <Th>Placa</Th>
                                            <Th>Veículo</Th>
                                            <Th>Dono</Th>
                                            <Th>Entrada</Th>
                                            <Th />
                                        </Tr>
                                    )}
                                </Thead>
                                <Tbody>
                                    {shown.map((row) =>
                                        kind === "militares" ? (
                                            <Tr key={row.id}>
                                                <Td data-label="Foto">
                                                    <VisitorImage imagePath={row.imagePath} alt={row.name} boxSize="48px" />
                                                </Td>
                                                <Td data-label="Militar" fontWeight="bold">{row.name}</Td>
                                                <Td data-label="Seção">{row.section}</Td>
                                                <Td data-label="Entrada">{since(row)}</Td>
                                                <Td textAlign="right">{action(row)}</Td>
                                            </Tr>
                                        ) : (
                                            <Tr key={row.id ?? `v-${row.licensePlate}-${row.time}`}>
                                                <Td data-label="Placa" fontWeight="bold">{row.licensePlate}</Td>
                                                <Td data-label="Veículo">
                                                    {row.carModel} - {row.color}
                                                </Td>
                                                <Td data-label="Dono">
                                                    <div>{row.ownerName || "Sem dono"}</div>
                                                    <Badge>{OWNER_LABELS[row.source] || row.source}</Badge>{" "}
                                                    {row.ownerInside === false && <Badge colorScheme="brand">Dono fora</Badge>}
                                                </Td>
                                                <Td data-label="Entrada">{since(row)}</Td>
                                                <Td textAlign="right">{action(row)}</Td>
                                            </Tr>
                                        )
                                    )}
                                </Tbody>
                            </Table>
                        </div>
                    )}
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default InsidePopup;
