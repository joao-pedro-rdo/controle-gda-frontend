import { Image } from "@chakra-ui/react";
import RowAction from "../../RowAction";
import StatusBadge from "../../StatusBadge";

const UnauthorizedPersonCard = ({ person, onEdit, onDelete, canEdit }) => {
    const formatCPF = (cpf) => {
        if (!cpf) return "";
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    };

    return (
        <div className="bg-white rounded-lg shadow-md border border-danger-200 overflow-hidden">
            <div className="p-4 flex flex-wrap gap-4">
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

                <div className="flex-1 min-w-[10rem] break-words">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold">{person.nome}</h3>
                        <StatusBadge icon="bloqueado" colorScheme="danger" variant="solid">
                            NÃO AUTORIZADA
                        </StatusBadge>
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
                    <div className="flex flex-wrap md:flex-col gap-2">
                        <RowAction icon="editar" label="Editar pessoa" colorScheme="brand" variant="outline" onClick={() => onEdit(person)} />
                        <RowAction icon="excluir" label="Excluir pessoa" colorScheme="danger" variant="outline" onClick={() => onDelete(person)} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default UnauthorizedPersonCard;
