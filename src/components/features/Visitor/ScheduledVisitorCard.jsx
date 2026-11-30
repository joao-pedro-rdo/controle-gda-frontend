import { Badge, Button } from "@chakra-ui/react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useAuth } from "../../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import VisitorInfo from "./VisitorInfo";
import { formatCpf } from "../../../utils/validation";
import { ICONS } from "../../icons";

const ScheduledVisitorCard = ({ visitor }) => {
    const auth = useAuth();
    const navigate = useNavigate();

    const handleConfirmScheduled = (scheduledVisitor) => {
        navigate("/visitante", {
            state: { scheduledVisitor }
        });
    };

    return (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="p-4 bg-brand-500">
                <h3 className="text-xl font-bold text-white truncate">{visitor.name}</h3>
                <Badge colorScheme="brand" variant="subtle" fontSize="0.8em" display="inline-flex" alignItems="center" gap={1}>
                    <ICONS.agendamento aria-hidden="true" />
                    AGENDADO
                </Badge>
            </div>
            <div className="p-4 space-y-2">
                <VisitorInfo icon="documento" label="CPF" value={formatCpf(visitor.idNumber)} />
                <VisitorInfo icon="telefone" label="Telefone" value={visitor.phoneNumber} />
                <VisitorInfo icon="veiculo" label="Veículo" value={`${visitor.carModel} - ${visitor.color}`} />
                <VisitorInfo icon="veiculo" label="Placa" value={visitor.licensePlate || "A pé"} />
                <VisitorInfo icon="destino" label="Destino" value={visitor.target} />
                <VisitorInfo icon="contato" label="Contato" value={visitor.contactPerson} />
            </div>
            <div className="p-4 bg-gray-50 border-t border-gray-200 text-center">
                <p className="text-sm font-medium text-gray-800">Horário Agendado</p>
                <p className="text-2xl font-bold text-brand-700">{format(new Date(visitor.scheduledDate), "HH:mm", { locale: ptBR })}</p>
                <p className="text-xs text-gray-500">{format(new Date(visitor.scheduledDate), "dd/MM/yyyy", { locale: ptBR })}</p>
            </div>
            <div className="p-4">
                {auth.user.role === "Guarda" && (
                    <Button
                        colorScheme="success"
                        width="100%"
                        leftIcon={<ICONS.entrada aria-hidden="true" />}
                        onClick={() => handleConfirmScheduled(visitor)}
                    >
                        Registrar Entrada
                    </Button>
                )}
                {(auth.user.role === "SFPC" || auth.user.role === "S2") && (
                     <div className="p-3 bg-gray-100 rounded-md text-center">
                        <p className="text-sm text-gray-600 font-style: italic">Apenas visualização</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ScheduledVisitorCard;
