import { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import client from '../../../services/client';
import {
    Box,
    Input,
    InputGroup,
    InputLeftElement,
    Icon,
    Text,
    VStack,
    HStack,
    Divider,
    Image
} from "@chakra-ui/react";
import { ICONS } from "../../icons";
import StatusBadge from "../../StatusBadge";

const UnauthorizedPanel = () => {
    const auth = useAuth();
    const [pessoasNaoAutorizadas, setPessoasNaoAutorizadas] = useState([]);
    const [filteredPessoas, setFilteredPessoas] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (auth.user.role === "Guarda") {
            loadPessoasNaoAutorizadas();
        }
    }, [auth.user.role]);

    useEffect(() => {
        if (searchTerm.trim() === "") {
            setFilteredPessoas(pessoasNaoAutorizadas);
        } else {
            const searchLower = searchTerm.toLowerCase();
            const searchNumbers = searchTerm.replace(/\D/g, "");

            const filtered = pessoasNaoAutorizadas.filter((pessoa) => {
                const nomeMatch = pessoa.nome?.toLowerCase().includes(searchLower);
                const cpfNumbers = pessoa.CPF?.replace(/\D/g, "");
                const cpfMatch = searchNumbers && cpfNumbers && cpfNumbers.includes(searchNumbers);
                return nomeMatch || cpfMatch;
            });
            setFilteredPessoas(filtered);
        }
    }, [searchTerm, pessoasNaoAutorizadas]);

    const loadPessoasNaoAutorizadas = async () => {
        try {
            setLoading(true);
            const response = await client.get("/pessoas-nao-autorizadas");
            setPessoasNaoAutorizadas(response.data);
            setFilteredPessoas(response.data);
        } catch (error) {
            console.error("Erro ao carregar pessoas não autorizadas:", error);
        } finally {
            setLoading(false);
        }
    };

    if (auth.user.role !== "Guarda") {
        return null;
    }

    return (
        <div className="w-full max-h-64 md:w-72 lg:w-80 md:max-h-screen shrink-0 md:sticky md:top-0 md:self-start bg-gray-100 border-b-2 md:border-b-0 md:border-r-2 border-gray-300 p-4 overflow-y-auto">
            <div className="space-y-3">
                <StatusBadge
                    icon="bloqueado"
                    colorScheme="danger"
                    display="flex"
                    justifyContent="center"
                    gap="8px"
                    fontSize="1rem"
                    p={2}
                    borderRadius="md"
                >
                    NÃO AUTORIZADOS
                </StatusBadge>

                <InputGroup size="sm">
                    <InputLeftElement pointerEvents="none">
                        <Icon as={ICONS.buscar} aria-hidden="true" color="gray.600" />
                    </InputLeftElement>
                    <Input
                        placeholder="Buscar por nome ou CPF..."
                        aria-label="Buscar por nome ou CPF"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        bg="white"
                        color="gray.900"
                    />
                </InputGroup>

                <p className="text-xs text-gray-700 text-center">
                    {filteredPessoas.length} pessoa(s) encontrada(s)
                </p>

                <Divider />

                {loading ? (
                    <p className="text-center">Carregando...</p>
                ) : (
                    <div className="space-y-2">
                        {filteredPessoas.map((pessoa) => (
                            <div key={pessoa.id} className="p-3 bg-white border border-danger-200 rounded-md shadow-sm">
                                <div className="flex space-x-3">
                                    {pessoa.imagePath && (
                                        <Image
                                            src={`/api/images/pessoas-nao-autorizadas/${pessoa.imagePath.split("/").pop()}`}
                                            alt="Foto"
                                            boxSize="40px"
                                            objectFit="cover"
                                            borderRadius="md"
                                            border="1px solid"
                                            borderColor="gray.300"
                                        />
                                    )}
                                    <div className="flex-1 space-y-1">
                                        <p className="text-xs font-bold text-danger-700">{pessoa.nome}</p>
                                        <p className="text-xs text-gray-700">CPF: {pessoa.CPF}</p>
                                        {pessoa.observacao && <p className="text-xs text-danger-700 italic">{pessoa.observacao}</p>}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {filteredPessoas.length === 0 && !loading && (
                            <p className="text-center text-gray-600 text-sm">
                                {searchTerm ? "Nenhuma pessoa encontrada" : "Nenhuma pessoa não autorizada cadastrada"}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UnauthorizedPanel;
