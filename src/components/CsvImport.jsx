import { useRef, useState } from "react";
import {
    Button,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalOverlay,
} from "@chakra-ui/react";
import { format } from "date-fns";
import client from "../services/client";
import { ICONS } from "./icons";
import { apiErrorMessage } from "../utils/validation";

const ENTITIES = {
    militares: {
        title: "Planilha de militares",
        columns: ["NOME", "NOME_DE_GUERRA", "PG", "CPF", "ESQUADRAO", "SECAO", "TELEFONE"],
        required: ["NOME", "NOME_DE_GUERRA", "PG", "CPF"],
    },
    permissionarios: {
        title: "Planilha de permissionários",
        columns: ["NOME", "CPF", "LOCAL", "TELEFONE"],
        required: ["NOME", "CPF"],
    },
    vehicles: {
        title: "Planilha de veículos",
        columns: ["PLACA", "MODELO", "COR", "CPF_DONO"],
        required: ["PLACA", "MODELO", "COR"],
        note: "CPF_DONO é opcional: com ele o veículo já fica vinculado (ou muda de dono). Importe antes os militares e permissionários. Veículo sem dono não registra no leitor até ser vinculado.",
    },
};

const fileLabel = (entity) => (entity === "vehicles" ? "veiculos" : entity);

function saveFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function downloadTemplate(entity) {
    // BOM para o Excel abrir em UTF-8.
    const text = `\uFEFF${ENTITIES[entity].columns.join(";")}\r\n`;
    saveFile(new Blob([text], { type: "text/csv;charset=utf-8" }), `modelo-${fileLabel(entity)}.csv`);
}

const IssueList = ({ title, issues, color, icon = "aviso" }) => {
    const Icon = ICONS[icon];
    if (issues.length === 0) return null;
    return (
        <div className={`rounded-lg p-3 mt-3 text-sm ${color}`}>
            <p className="font-semibold flex items-center gap-2">
                <Icon aria-hidden="true" className="shrink-0" /> {title}
            </p>
            <ul className="mt-1 max-h-56 overflow-y-auto">
                {issues.map((issue, index) => (
                    <li key={index}>
                        Linha {issue.linha}
                        {issue.registro ? ` (${issue.registro})` : ""}: {issue.erro}
                    </li>
                ))}
            </ul>
        </div>
    );
};

// Planilha CSV de militares, permissionários ou veículos (S2): baixar os dados,
// corrigir e reenviar, ou cadastrar em lote.
const CsvImport = ({ entity, onImported }) => {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [error, setError] = useState(null);
    const [results, setResults] = useState(null);
    const fileRef = useRef(null);
    const config = ENTITIES[entity];

    const close = () => {
        if (busy) return;
        setOpen(false);
        setError(null);
        setResults(null);
    };

    const downloadData = async () => {
        setDownloading(true);
        setError(null);
        try {
            const { data } = await client.get(`/${entity}/export-csv`, { responseType: "blob", timeout: 120000 });
            saveFile(data, `${fileLabel(entity)}-${format(new Date(), "yyyy-MM-dd-HHmm")}.csv`);
        } catch (err) {
            setError(apiErrorMessage(err, "Não foi possível baixar os dados."));
        } finally {
            setDownloading(false);
        }
    };

    const handleFile = async (event) => {
        const file = event.target.files[0];
        event.target.value = "";
        if (!file) return;
        const data = new FormData();
        data.append("file", file);
        setBusy(true);
        setError(null);
        setResults(null);
        try {
            // Planilha grande passa do tempo padrão do client.
            const response = await client.post(`/${entity}/import-csv`, data, { timeout: 120000 });
            setResults(response.data.results);
            onImported?.();
        } catch (err) {
            setError(apiErrorMessage(err, "Não foi possível importar o arquivo."));
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <Button variant="outline" colorScheme="brand" flexShrink={0} leftIcon={<ICONS.importar aria-hidden="true" />} onClick={() => setOpen(true)}>
                Planilha CSV
            </Button>
            <Modal isOpen={open} onClose={close} size="2xl" scrollBehavior="inside">
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>{config.title}</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody pb={6}>
                        <h3 className="font-semibold">Corrigir os dados cadastrados</h3>
                        <ol className="list-decimal pl-5 mt-1 text-sm text-gray-700 space-y-1">
                            <li>Baixe os dados e abra no Excel.</li>
                            <li>Corrija o que precisar, sem mexer na coluna ID, e salve como CSV.</li>
                            <li>Envie o arquivo: só as células alteradas são gravadas. Célula vazia mantém o valor atual. SITUACAO e NOME_DONO são só para consulta.</li>
                        </ol>
                        <Button
                            mt={3}
                            variant="outline"
                            colorScheme="brand"
                            leftIcon={<ICONS.exportar aria-hidden="true" />}
                            isLoading={downloading}
                            loadingText="Baixando..."
                            isDisabled={busy}
                            onClick={downloadData}
                        >
                            Baixar dados
                        </Button>

                        <h3 className="font-semibold mt-5">Cadastrar novos</h3>
                        <p className="text-sm text-gray-700 mt-1">
                            Deixe a coluna ID vazia ou use o modelo em branco. Colunas: {config.columns.map((c) => (config.required.includes(c) ? `${c}*` : c)).join(", ")}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            * obrigatórias. Sem ID, quem já está cadastrado é ignorado, sem alterar nada.
                        </p>
                        {config.note && <p className="text-sm text-gray-700 mt-2">{config.note}</p>}

                        <div className="mt-3">
                            <Button variant="outline" colorScheme="brand" leftIcon={<ICONS.exportar aria-hidden="true" />} onClick={() => downloadTemplate(entity)}>
                                Baixar modelo em branco
                            </Button>
                        </div>

                        <div className="mt-5 pt-4 border-t border-gray-200">
                            <Button colorScheme="brand" leftIcon={<ICONS.importar aria-hidden="true" />} isLoading={busy} loadingText="Enviando..." onClick={() => fileRef.current.click()}>
                                Enviar planilha
                            </Button>
                            <input ref={fileRef} type="file" accept=".csv" hidden onChange={handleFile} aria-label="Arquivo CSV" />
                        </div>

                        {error && (
                            <p className="bg-danger-50 border border-danger-200 text-danger-700 rounded-lg p-3 mt-4 flex items-center gap-2">
                                <ICONS.aviso aria-hidden="true" /> {error}
                            </p>
                        )}
                        {results && (
                            <div className="mt-4">
                                <p className="font-semibold">
                                    {results.total} linhas: {results.sucessos} novas, {results.atualizados} atualizadas,{" "}
                                    {results.semAlteracao} sem mudança, {results.duplicados} duplicadas, {results.falhas} com erro
                                </p>
                                <IssueList title="Não gravadas" issues={results.erros} color="bg-danger-50 text-danger-700" />
                                <IssueList title="Importadas com ressalva" issues={results.avisos} color="bg-warning-50 text-warning-800" />
                                <IssueList title="Atualizadas" issues={results.alteracoes} icon="ok" color="bg-success-50 text-success-800" />
                            </div>
                        )}
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>
    );
};

export default CsvImport;
