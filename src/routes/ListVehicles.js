import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Badge,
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
    Select,
    Table,
    Tbody,
    Td,
    Th,
    Thead,
    Tr,
    useToast,
} from "@chakra-ui/react";
import CsvImport from "../components/CsvImport";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import RowAction from "../components/RowAction";
import { ICONS } from "../components/icons";
import Unauthorized from "../components/Unauthorized";
import OwnerPicker from "../components/features/Vehicle/OwnerPicker";
import { useAuth } from "../context/AuthContext";
import client from "../services/client";
import { OWNER_LABELS } from "../utils/access";
import { downloadQr } from "../utils/qr";
import { apiErrorMessage, digitsOnly, formatCpf } from "../utils/validation";

const FILTERS = {
    active: (v) => v.active,
    noOwner: (v) => !v.owner,
    legacy: (v) => v.owner?.type === "legado",
    inactive: (v) => !v.active,
    all: () => true,
};

const ListVehicles = () => {
    const auth = useAuth();
    const toast = useToast();
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState("active");
    const [search, setSearch] = useState("");
    const [linking, setLinking] = useState(null);
    const [owner, setOwner] = useState(null);
    const [busy, setBusy] = useState(false);
    const isS2 = auth.user.role === "S2";

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await client.get("/vehicles");
            setVehicles(data);
            setError(null);
        } catch (err) {
            setError(apiErrorMessage(err, "Não foi possível carregar os veículos."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isS2) load();
    }, [isS2, load]);

    const shown = useMemo(() => {
        const term = search.trim().toLowerCase();
        const digits = digitsOnly(term);
        return vehicles.filter(FILTERS[filter]).filter(
            (v) =>
                !term ||
                [v.licensePlate, v.carModel, v.owner?.name, v.owner?.completeName].some((text) => text?.toLowerCase().includes(term)) ||
                (digits.length >= 3 && digitsOnly(v.owner?.cpf).includes(digits))
        );
    }, [vehicles, filter, search]);

    const noOwner = useMemo(() => vehicles.filter(FILTERS.noOwner).length, [vehicles]);

    if (!isS2) return <Unauthorized />;

    const run = async (request, success) => {
        setBusy(true);
        try {
            await request();
            toast({ status: "success", title: success, duration: 3000, isClosable: true });
            setLinking(null);
            load();
        } catch (err) {
            toast({ status: "error", title: apiErrorMessage(err, "Não foi possível salvar."), duration: 6000, isClosable: true });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <PageHeader icon="veiculo" title="Veículos" subtitle="Veículos de militares e permissionários." />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
                <div className="flex flex-col md:flex-row gap-3">
                    <Select value={filter} onChange={(e) => setFilter(e.target.value)} maxW={{ md: "240px" }} bg="white">
                        <option value="active">Ativos</option>
                        <option value="noOwner">Sem dono ({noOwner})</option>
                        <option value="legacy">Cadastro antigo (não migrado)</option>
                        <option value="inactive">Inativos</option>
                        <option value="all">Todos</option>
                    </Select>
                    <InputGroup>
                        <InputLeftElement pointerEvents="none">
                            <ICONS.buscar aria-hidden="true" className="text-brand-500" />
                        </InputLeftElement>
                        <Input placeholder="Buscar por placa, modelo, dono ou CPF" value={search} onChange={(e) => setSearch(e.target.value)} bg="white" />
                    </InputGroup>
                    <CsvImport entity="vehicles" onImported={load} />
                    <Button as={Link} to="/veiculos" colorScheme="brand" flexShrink={0} leftIcon={<ICONS.novo aria-hidden="true" />}>
                        Novo Veículo
                    </Button>
                </div>

                {loading && <p className="text-gray-600 py-8 text-center">Carregando veículos...</p>}
                {error && (
                    <p className="bg-danger-50 border border-danger-200 rounded-lg p-4 text-danger-700 flex items-center gap-2">
                        <ICONS.aviso aria-hidden="true" /> {error}
                    </p>
                )}
                {!loading && !error && shown.length === 0 && (
                    <p className="text-gray-600 py-8 text-center flex items-center justify-center gap-2">
                        <ICONS.vazio aria-hidden="true" /> Nenhum veículo encontrado.
                    </p>
                )}
                {!loading && !error && shown.length > 0 && (
                    <div className="bg-white rounded-lg shadow overflow-x-auto">
                        <Table size="sm" className="tabela-cartoes">
                            <Thead>
                                <Tr>
                                    <Th>Placa</Th>
                                    <Th>Veículo</Th>
                                    <Th>Dono</Th>
                                    <Th>CPF</Th>
                                    <Th textAlign="right">Ações</Th>
                                </Tr>
                            </Thead>
                            <Tbody>
                                {shown.map((v) => (
                                    <Tr key={v.id}>
                                        <Td data-label="Placa" fontWeight="bold">
                                            {v.licensePlate} {!v.active && <Badge colorScheme="warning">Inativo</Badge>}
                                        </Td>
                                        <Td data-label="Veículo">
                                            {v.carModel} - {v.color}
                                        </Td>
                                        <Td data-label="Dono">
                                            {v.owner ? (
                                                <>
                                                    {v.owner.name} <Badge>{OWNER_LABELS[v.owner.type]}</Badge>{" "}
                                                    {!v.owner.active && <Badge colorScheme="warning">Inativo</Badge>}{" "}
                                                    {v.owner.cnhPending && <Badge colorScheme="warning">CNH pendente</Badge>}
                                                </>
                                            ) : (
                                                <Badge colorScheme="danger" display="inline-flex" alignItems="center" gap={1}>
                                                    <ICONS.semDono aria-hidden="true" /> Sem dono
                                                </Badge>
                                            )}
                                        </Td>
                                        <Td data-label="CPF" whiteSpace="nowrap">{v.owner?.cpf ? formatCpf(v.owner.cpf) : "-"}</Td>
                                        <Td textAlign="right" whiteSpace="nowrap">
                                            <RowAction icon="qr" label="QR Code" colorScheme="brand" onClick={() => downloadQr("vehicle", v.licensePlate, v.licensePlate)} />
                                            <RowAction
                                                icon="transferir"
                                                label={v.owner ? "Transferir" : "Vincular"}
                                                colorScheme="brand"
                                                onClick={() => { setOwner(null); setLinking(v); }}
                                            />
                                            <RowAction icon="editar" label="Editar" colorScheme="brand" as={Link} to={`/veiculos/${v.id}`} />
                                            <RowAction
                                                icon={v.active ? "inativar" : "reativar"}
                                                label={v.active ? "Inativar" : "Reativar"}
                                                colorScheme={v.active ? "warning" : "success"}
                                                isDisabled={busy}
                                                onClick={() =>
                                                    run(
                                                        () => client.put(`/vehicles/${v.id}/active`, { active: !v.active }),
                                                        v.active ? "Veículo inativado" : "Veículo reativado"
                                                    )
                                                }
                                            />
                                        </Td>
                                    </Tr>
                                ))}
                            </Tbody>
                        </Table>
                    </div>
                )}
            </div>

            <Modal isOpen={Boolean(linking)} onClose={() => setLinking(null)} size="xl">
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>
                        {linking?.owner ? "Transferir" : "Vincular"} {linking?.licensePlate}
                    </ModalHeader>
                    <ModalCloseButton />
                    <ModalBody pb={6}>
                        {linking?.owner && <p className="mb-3">Dono atual: {linking.owner.name}</p>}
                        {linking && <OwnerPicker value={owner} onChange={setOwner} />}
                        <Button
                            mt={4}
                            colorScheme="brand"
                            leftIcon={<ICONS.confirmar aria-hidden="true" />}
                            isDisabled={!owner}
                            isLoading={busy}
                            onClick={() =>
                                run(
                                    () => client.put(`/vehicles/${linking.id}/owner`, { ownerType: owner.type, ownerId: owner.id }),
                                    "Dono atualizado"
                                )
                            }
                        >
                            Confirmar
                        </Button>
                    </ModalBody>
                </ModalContent>
            </Modal>
        </div>
    );
};

export default ListVehicles;
