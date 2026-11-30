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
import client from "../services/client";
import { ICONS } from "./icons";
import { apiErrorMessage } from "../utils/validation";

const ENTITIES = {
    militares: {
        title: "Importar militares",
        columns: ["NOME", "NOME_DE_GUERRA", "PG", "CPF", "CNH", "ESQUADRAO", "SECAO", "TELEFONE"],
        required: ["NOME", "NOME_DE_GUERRA", "PG", "CPF"],
    },
    permissionarios: {
        title: "Importar permissionários",
        columns: ["NOME", "CPF", "LOCAL", "TELEFONE", "CNH"],
        required: ["NOME", "CPF"],
    },
    vehicles: {
        title: "Importar veículos",
        columns: ["PLACA", "MODELO", "COR", "CPF_DONO"],
        required: ["PLACA", "MODELO", "COR"],
        note: "CPF_DONO é opcional: com ele o veículo já fica vinculado. Importe antes os militares e permissionários. Veículo sem dono não registra no leitor até ser vinculado.",
    },
};

function downloadTemplate(entity) {
    // BOM para o Excel abrir em UTF-8.
    const blob = new Blob([`﻿${ENTITIES[entity].columns.join(";")}\r\n`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `modelo-${entity === "vehicles" ? "veiculos" : entity}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

const IssueList = ({ title, issues, color }) =>
    issues.length > 0 && (
        <div className={`rounded-lg p-3 mt-3 text-sm ${color}`}>
            <p className="font-semibold flex items-center gap-2">
                <ICONS.aviso aria-hidden="true" className="shrink-0" /> {title}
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

// Importação CSV de militares, permissionários ou veículos (S2).
const CsvImport = ({ entity, onImported }) => {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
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
                Importar CSV
            </Button>
            <Modal isOpen={open} onClose={close} size="2xl" scrollBehavior="inside">
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>{config.title}</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody pb={6}>
                        <p className="text-sm text-gray-700">
                            Colunas: {config.columns.map((c) => (config.required.includes(c) ? `${c}*` : c)).join(", ")}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            * obrigatórias. Quem já está cadastrado é ignorado, sem alterar nada.
                        </p>
                        {config.note && <p className="text-sm text-gray-700 mt-2">{config.note}</p>}

                        <div className="flex flex-wrap gap-3 mt-4">
                            <Button variant="outline" colorScheme="brand" leftIcon={<ICONS.exportar aria-hidden="true" />} onClick={() => downloadTemplate(entity)}>
                                Baixar modelo
                            </Button>
                            <Button colorScheme="brand" leftIcon={<ICONS.importar aria-hidden="true" />} isLoading={busy} loadingText="Importando..." onClick={() => fileRef.current.click()}>
                                Escolher arquivo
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
                                    {results.total} linhas: {results.sucessos} importadas, {results.duplicados} duplicadas,{" "}
                                    {results.falhas} com erro
                                </p>
                                <IssueList title="Não importadas" issues={results.erros} color="bg-danger-50 text-danger-700" />
                                <IssueList title="Importadas com ressalva" issues={results.avisos} color="bg-warning-50 text-warning-800" />
                            </div>
                        )}
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>
    );
};

export default CsvImport;
