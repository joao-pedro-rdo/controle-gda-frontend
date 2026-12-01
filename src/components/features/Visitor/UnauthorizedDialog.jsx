import { useEffect, useState } from "react";
import {
    Button,
    Icon,
    Image,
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
import { ICONS } from "../../icons";
import { filterUnauthorized } from "../../../utils/unauthorized";

// Lista de pessoas não autorizadas, aberta pela Guarda no Registro de Visitantes.
const UnauthorizedDialog = ({ isOpen, onClose, people, loading, error, onRetry, initialSearch = "" }) => {
    const [search, setSearch] = useState(initialSearch);

    useEffect(() => {
        if (isOpen) setSearch(initialSearch);
    }, [isOpen, initialSearch]);

    const shown = filterUnauthorized(people, search);

    return (
        <Modal isOpen={isOpen} onClose={onClose} size={{ base: "full", md: "xl" }} scrollBehavior="inside">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>
                    <span className="flex items-center gap-2 text-danger-800">
                        <ICONS.bloqueado aria-hidden="true" className="text-danger-500 shrink-0" />
                        Não autorizados
                    </span>
                </ModalHeader>
                <ModalCloseButton aria-label="Fechar" />
                <ModalBody pb={6}>
                    <InputGroup>
                        <InputLeftElement pointerEvents="none">
                            <Icon as={ICONS.buscar} aria-hidden="true" color="gray.600" />
                        </InputLeftElement>
                        <Input
                            placeholder="Buscar por nome ou CPF"
                            aria-label="Buscar por nome ou CPF"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </InputGroup>

                    {loading && <p className="mt-4 text-gray-700">Carregando...</p>}
                    {error && (
                        <div role="alert" className="mt-4 space-y-3">
                            <p className="flex items-center gap-2 text-danger-800">
                                <ICONS.aviso aria-hidden="true" className="shrink-0" /> {error}
                            </p>
                            <Button leftIcon={<ICONS.trocarCamera aria-hidden="true" />} onClick={onRetry}>
                                Tentar de novo
                            </Button>
                        </div>
                    )}
                    {!loading && !error && (
                        <>
                            <p className="mt-3 text-sm text-gray-700">{shown.length} pessoa(s) encontrada(s)</p>
                            <ul className="mt-3 space-y-2">
                                {shown.map((person) => (
                                    <li key={person.id} className="flex gap-3 border border-danger-200 rounded p-3">
                                        {person.imagePath && (
                                            <Image
                                                src={`/api/images/pessoas-nao-autorizadas/${person.imagePath.split("/").pop()}`}
                                                alt={`Foto de ${person.nome}`}
                                                boxSize="64px"
                                                objectFit="cover"
                                                borderRadius="md"
                                            />
                                        )}
                                        <div className="min-w-0 break-words">
                                            <p className="font-semibold text-danger-800">{person.nome}</p>
                                            <p className="text-sm text-gray-700">CPF: {person.CPF}</p>
                                            {person.observacao && (
                                                <p className="text-sm text-danger-800 italic">{person.observacao}</p>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            {shown.length === 0 && (
                                <p className="mt-4 flex items-center justify-center gap-2 text-gray-700">
                                    <ICONS.vazio aria-hidden="true" />
                                    {search ? "Nenhuma pessoa encontrada" : "Nenhuma pessoa não autorizada cadastrada"}
                                </p>
                            )}
                        </>
                    )}
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default UnauthorizedDialog;
