import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Badge, Button, Input, Table, Tbody, Td, Th, Thead, Tr, useToast } from "@chakra-ui/react";
import xlsx from "json-as-xlsx";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { ICONS } from "../components/icons";
import Unauthorized from "../components/Unauthorized";
import { useAuth } from "../context/AuthContext";
import client from "../services/client";
import { OWNER_LABELS } from "../utils/access";
import { localDateInput } from "../utils/dates";
import { recordNote } from "../utils/reportHelpers";
import { apiErrorMessage } from "../utils/validation";

const VehicleReport = () => {
    const auth = useAuth();
    const toast = useToast();
    const [start, setStart] = useState(() => localDateInput());
    const [end, setEnd] = useState(() => localDateInput());
    const [search, setSearch] = useState("");
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const hasAccess = ["S2", "Scmt"].includes(auth.user.role);

    const load = useCallback(async () => {
        const from = new Date(`${start}T00:00`);
        const to = new Date(`${end}T00:00`);
        to.setDate(to.getDate() + 1);
        if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to <= from) {
            setError("Informe um período válido.");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const { data } = await client.get("/access/vehicle-movements", {
                params: { from: from.toISOString(), to: to.toISOString() },
            });
            setRows(data);
        } catch (err) {
            setRows([]);
            setError(apiErrorMessage(err, "Não foi possível carregar o relatório."));
        } finally {
            setLoading(false);
        }
    }, [start, end]);

    useEffect(() => {
        if (hasAccess) load();
    }, [hasAccess, load]);

    const shown = useMemo(() => {
        const term = search.trim().toLowerCase();
        return rows.filter((r) => [r.licensePlate, r.ownerName, r.carModel].some((text) => text?.toLowerCase().includes(term)));
    }, [rows, search]);

    if (!hasAccess) return <Unauthorized />;

    const cancel = async (row) => {
        try {
            await client.post(`/access/vehicle/${row.id}/cancel`);
            load();
        } catch (err) {
            toast({ status: "error", title: apiErrorMessage(err, "Não foi possível desfazer."), duration: 6000, isClosable: true });
        }
    };

    const exportExcel = () =>
        xlsx(
            [
                {
                    sheet: "Veículos",
                    columns: [
                        { label: "Dia", value: "day" },
                        { label: "Hora", value: "hour" },
                        { label: "Entrada/Saída", value: "type" },
                        { label: "Placa", value: "licensePlate" },
                        { label: "Veículo", value: "car" },
                        { label: "Dono", value: "ownerName" },
                        { label: "Registrado por", value: "registeredBy" },
                        { label: "Observação", value: "note" },
                    ],
                    content: shown.map((r) => ({
                        day: format(new Date(r.time), "dd/MM/yyyy"),
                        hour: format(new Date(r.time), "HH:mm:ss"),
                        type: r.type,
                        licensePlate: r.licensePlate,
                        car: `${r.carModel} - ${r.color}`,
                        ownerName: r.ownerName || "",
                        registeredBy: r.registeredBy || "",
                        note: recordNote(r),
                    })),
                },
            ],
            { fileName: `Veículos ${start} a ${end}`, extraLength: 3 }
        );

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <PageHeader
                icon="veiculo"
                title="Relatório de Veículos"
                subtitle="Leituras do adesivo de militares e permissionários. Carro de visitante fica no relatório de entrada e saída."
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-end gap-3 print:hidden">
                    <label className="text-sm text-gray-700">
                        De
                        <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} bg="white" />
                    </label>
                    <label className="text-sm text-gray-700">
                        Até
                        <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} bg="white" />
                    </label>
                    <Input placeholder="Buscar por placa, dono ou modelo" value={search} onChange={(e) => setSearch(e.target.value)} bg="white" />
                    <Button onClick={() => window.print()} variant="outline" colorScheme="brand" flexShrink={0} leftIcon={<ICONS.imprimir aria-hidden="true" />}>
                        Imprimir
                    </Button>
                    <Button onClick={exportExcel} colorScheme="brand" isDisabled={shown.length === 0} flexShrink={0} leftIcon={<ICONS.exportar aria-hidden="true" />}>
                        Exportar Excel
                    </Button>
                </div>

                {loading && <p className="text-gray-600 py-8 text-center">Carregando...</p>}
                {error && (
                    <p className="bg-danger-50 border border-danger-200 rounded-lg p-4 text-danger-700 flex items-center gap-2">
                        <ICONS.aviso aria-hidden="true" /> {error}
                    </p>
                )}
                {!loading && !error && (
                    <div className="bg-white rounded-lg shadow overflow-x-auto print:overflow-visible">
                        <p className="p-4 text-sm text-gray-600">{shown.length} registros</p>
                        <Table size="sm" className="tabela-cartoes">
                            <Thead>
                                <Tr>
                                    <Th>Data / Hora</Th>
                                    <Th>Tipo</Th>
                                    <Th>Placa</Th>
                                    <Th>Veículo</Th>
                                    <Th>Dono</Th>
                                    <Th>Registrado por</Th>
                                    <Th>Observação</Th>
                                </Tr>
                            </Thead>
                            <Tbody>
                                {shown.map((r) => (
                                    <Tr key={r.id} opacity={r.cancelledAt ? 0.5 : 1}>
                                        <Td data-label="Data / Hora" whiteSpace="nowrap">{format(new Date(r.time), "dd/MM/yyyy HH:mm:ss")}</Td>
                                        <Td data-label="Tipo">
                                            <StatusBadge
                                                icon={r.type === "Saída" ? "saida" : "entrada"}
                                                colorScheme={r.type === "Saída" ? "danger" : "success"}
                                            >
                                                {r.type}
                                            </StatusBadge>
                                        </Td>
                                        <Td data-label="Placa" fontWeight="bold">{r.licensePlate}</Td>
                                        <Td data-label="Veículo">
                                            {r.carModel} - {r.color}
                                        </Td>
                                        <Td data-label="Dono">
                                            {r.ownerName} {r.ownerType && <Badge>{OWNER_LABELS[r.ownerType] || r.ownerType}</Badge>}
                                        </Td>
                                        <Td data-label="Registrado por">{r.registeredBy}</Td>
                                        <Td data-label="Observação">
                                            {recordNote(r)}
                                            {auth.user.role === "S2" && !r.cancelledAt && (
                                                <Button size="xs" variant="outline" ml={2} minH={{ base: "44px", md: "auto" }} className="print:hidden" onClick={() => cancel(r)}>
                                                    <ICONS.desfazer aria-hidden="true" className="mr-2 print:hidden" />
                                                    Desfazer
                                                </Button>
                                            )}
                                        </Td>
                                    </Tr>
                                ))}
                            </Tbody>
                        </Table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VehicleReport;
