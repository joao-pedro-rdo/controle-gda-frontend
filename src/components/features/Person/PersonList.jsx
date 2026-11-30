import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    AlertDialog,
    AlertDialogBody,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogOverlay,
    Badge,
    Button,
    Input,
    Select,
    Table,
    Tbody,
    Td,
    Th,
    Thead,
    Tr,
    useToast,
} from "@chakra-ui/react";
import client from "../../../services/client";
import CsvImport from "../../CsvImport";
import VisitorImage from "../../VisitorImage";
import { PERSON_KINDS } from "./personKinds";
import { downloadQr } from "../../../utils/qr";
import { apiErrorMessage, digitsOnly, formatCpf } from "../../../utils/validation";

const FILTERS = {
    active: (p) => p.active,
    inactive: (p) => !p.active,
    pending: (p) => p.active && (!p.CPF || p.pg === null || (p.vehicles.length > 0 && !p.driverLicense)),
    all: () => true,
};

const PersonList = ({ kind }) => {
    const config = PERSON_KINDS[kind];
    const toast = useToast();
    const [people, setPeople] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("active");
    const [changing, setChanging] = useState(null);
    const [busy, setBusy] = useState(false);
    const cancelRef = useRef();

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await client.get(config.api);
            setPeople(data);
            setError(null);
        } catch (err) {
            setError(apiErrorMessage(err, "Não foi possível carregar a lista."));
        } finally {
            setLoading(false);
        }
    }, [config.api]);

    useEffect(() => {
        load();
    }, [load]);

    const shown = useMemo(() => {
        const term = search.trim().toLowerCase();
        const digits = digitsOnly(term);
        return people.filter(FILTERS[filter]).filter(
            (p) =>
                !term ||
                `${config.label(p)} ${p.completeName}`.toLowerCase().includes(term) ||
                (digits.length >= 3 && digitsOnly(p.CPF).includes(digits)) ||
                p.vehicles.some((v) => v.licensePlate.toLowerCase().includes(term))
        );
    }, [people, search, filter, config]);

    const setActive = async () => {
        setBusy(true);
        try {
            await client.put(`${config.api}/${changing.id}/active`, { active: !changing.active });
            toast({ status: "success", title: changing.active ? "Cadastro inativado" : "Cadastro reativado", duration: 3000, isClosable: true });
            setChanging(null);
            load();
        } catch (err) {
            toast({ status: "error", title: apiErrorMessage(err, "Não foi possível alterar."), duration: 6000, isClosable: true });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
                <Select value={filter} onChange={(e) => setFilter(e.target.value)} maxW={{ md: "220px" }} bg="white">
                    <option value="active">Ativos</option>
                    <option value="pending">Com pendência</option>
                    <option value="inactive">Inativos</option>
                    <option value="all">Todos</option>
                </Select>
                <Input placeholder="Buscar por nome, CPF ou placa" value={search} onChange={(e) => setSearch(e.target.value)} bg="white" />
                <CsvImport entity={config.csv} onImported={load} />
                <Button as={Link} to={config.formPath} colorScheme="red" flexShrink={0}>
                    Novo {config.one}
                </Button>
            </div>

            {loading && <p className="text-gray-600 py-8 text-center">Carregando...</p>}
            {error && <p className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">{error}</p>}
            {!loading && !error && shown.length === 0 && (
                <p className="text-gray-600 py-8 text-center">Nenhum cadastro encontrado.</p>
            )}
            {!loading && !error && shown.length > 0 && (
                <div className="bg-white rounded-lg shadow overflow-x-auto">
                    <Table size="sm">
                        <Thead>
                            <Tr>
                                <Th>Foto</Th>
                                <Th>{config.one}</Th>
                                <Th>CPF</Th>
                                <Th>{kind === "militar" ? "Esqd / Seção" : "Local"}</Th>
                                <Th>Veículos</Th>
                                <Th textAlign="right">Ações</Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {shown.map((p) => (
                                <Tr key={p.id}>
                                    <Td>
                                        <VisitorImage imagePath={p.imagePath} alt={p.completeName} boxSize="48px" />
                                    </Td>
                                    <Td>
                                        <div className="font-semibold">{config.label(p)}</div>
                                        {kind === "militar" && <div className="text-xs text-gray-500">{p.completeName}</div>}
                                        {!p.active && <Badge colorScheme="orange">Inativo</Badge>}{" "}
                                        {p.pg === null && <Badge colorScheme="yellow">P/G pendente</Badge>}
                                    </Td>
                                    <Td whiteSpace="nowrap">
                                        {p.CPF ? formatCpf(p.CPF) : <Badge colorScheme="yellow">CPF pendente</Badge>}
                                    </Td>
                                    <Td>{kind === "militar" ? [p.company, p.section].filter(Boolean).join(" / ") : p.local}</Td>
                                    <Td>
                                        {p.vehicles.map((v) => v.licensePlate).join(", ") || "-"}{" "}
                                        {p.vehicles.length > 0 && !p.driverLicense && <Badge colorScheme="yellow">CNH pendente</Badge>}
                                    </Td>
                                    <Td textAlign="right" whiteSpace="nowrap">
                                        <Button
                                            size="sm"
                                            colorScheme="green"
                                            variant="outline"
                                            mr={2}
                                            isDisabled={!p.CPF}
                                            onClick={() => downloadQr(kind, p.CPF, `${config.label(p)}_${p.CPF}`)}
                                        >
                                            QR Code
                                        </Button>
                                        <Button as={Link} to={`${config.formPath}/${p.id}`} size="sm" colorScheme="blue" variant="outline" mr={2}>
                                            Editar
                                        </Button>
                                        <Button size="sm" colorScheme={p.active ? "orange" : "teal"} variant="outline" onClick={() => setChanging(p)}>
                                            {p.active ? "Inativar" : "Reativar"}
                                        </Button>
                                    </Td>
                                </Tr>
                            ))}
                        </Tbody>
                    </Table>
                </div>
            )}

            <AlertDialog isOpen={Boolean(changing)} leastDestructiveRef={cancelRef} onClose={() => setChanging(null)}>
                <AlertDialogOverlay>
                    <AlertDialogContent>
                        <AlertDialogHeader>{changing?.active ? "Inativar" : "Reativar"} cadastro</AlertDialogHeader>
                        <AlertDialogBody>
                            {changing?.active ? (
                                <>
                                    <strong>{config.label(changing)}</strong> não poderá mais registrar entrada, e os veículos dele também
                                    não. Se estiver dentro, a entrada é encerrada como saída não registrada. O histórico é mantido.
                                </>
                            ) : (
                                changing && (
                                    <>
                                        <strong>{config.label(changing)}</strong> e os veículos dele voltam a registrar entrada.
                                    </>
                                )
                            )}
                        </AlertDialogBody>
                        <AlertDialogFooter>
                            <Button ref={cancelRef} onClick={() => setChanging(null)} isDisabled={busy}>
                                Voltar
                            </Button>
                            <Button colorScheme={changing?.active ? "orange" : "teal"} ml={3} onClick={setActive} isLoading={busy}>
                                {changing?.active ? "Inativar" : "Reativar"}
                            </Button>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialogOverlay>
            </AlertDialog>
        </div>
    );
};

export default PersonList;
