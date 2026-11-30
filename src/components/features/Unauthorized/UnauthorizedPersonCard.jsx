import {
    Box,
    Badge,
    Text,
    VStack,
    HStack,
    Image,
    IconButton,
} from "@chakra-ui/react";
import { ICONS } from "../../icons";

const UnauthorizedPersonCard = ({ person, onEdit, onDelete, canEdit }) => {
    const formatCPF = (cpf) => {
        if (!cpf) return "";
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    };

    return (
        <div className="bg-white rounded-lg shadow-md border border-danger-200 overflow-hidden">
            <div className="p-4 flex space-x-4">
                <div className="flex-shrink-0">
                    {person.imagePath ? (
                        <Image
                            src={`/api/images/pessoas-nao-autorizadas/${person.imagePath.split("/").pop()}`}
                            alt={person.nome}
                            width="80px"
                            height="80px"
                            objectFit="cover"
                            borderRadius="md"
                            border="2px solid"
                            borderColor="danger.200"
                        />
                    ) : (
                        <div className="w-20 h-20 bg-gray-100 rounded-md flex items-center justify-center border-2 border-gray-200">
                            <p className="text-xs text-gray-500">Sem foto</p>
                        </div>
                    )}
                </div>

                <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold">{person.nome}</h3>
                        <Badge colorScheme="danger" variant="solid" display="inline-flex" alignItems="center" gap={1}>
                            <ICONS.bloqueado aria-hidden="true" />
                            NÃO AUTORIZADA
                        </Badge>
                    </div>
                    <p className="text-sm text-gray-600">
                        <strong>CPF:</strong> {formatCPF(person.CPF)}
                    </p>
                    {person.observacao && (
                        <p className="text-sm text-gray-700 mt-2">
                            <strong>Observação:</strong> {person.observacao}
                        </p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                        Cadastrado em: {new Date(person.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                </div>

                {canEdit && (
                    <div className="flex flex-col space-y-2">
                        <IconButton
                            icon={<ICONS.editar aria-hidden="true" />}
                            colorScheme="brand"
                            variant="outline"
                            size="sm"
                            minW={{ base: "44px", md: 8 }}
                            h={{ base: "44px", md: 8 }}
                            onClick={() => onEdit(person)}
                            aria-label="Editar pessoa"
                        />
                        <IconButton
                            icon={<ICONS.excluir aria-hidden="true" />}
                            colorScheme="danger"
                            variant="outline"
                            size="sm"
                            minW={{ base: "44px", md: 8 }}
                            h={{ base: "44px", md: 8 }}
                            onClick={() => onDelete(person)}
                            aria-label="Excluir pessoa"
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default UnauthorizedPersonCard;
