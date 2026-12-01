import { useDestinations } from "../../../hooks/useDestinations";
import FieldLabel from "../../FieldLabel";
import { FIELD_CLASS } from "../../fieldClass";

// Dropdown com as seções cadastradas em Configurações (mesma lista dos
// destinos de visitante). Um valor antigo fora da lista continua aparecendo
// para não ser apagado ao editar.
const DestinationSelect = ({ id = "section", name = "section", label = "Seção", defaultValue = "", required = false, requiredMark = false, className = "" }) => {
    const { destinations, loading } = useDestinations();
    const options =
        defaultValue && !destinations.includes(defaultValue)
            ? [defaultValue, ...destinations]
            : destinations;

    return (
        <div className={className}>
            <FieldLabel htmlFor={id} requiredMark={requiredMark}>{label}</FieldLabel>
            <select
                // remonta quando a lista chega, para o defaultValue ser aplicado
                key={loading ? "loading" : "ready"}
                id={id}
                name={name}
                defaultValue={defaultValue}
                required={required}
                disabled={loading}
                className={`mt-1 ${FIELD_CLASS} disabled:bg-gray-100`}
            >
                <option value="">{loading ? "Carregando..." : "Selecione..."}</option>
                {options.map((destination) => (
                    <option key={destination} value={destination}>{destination}</option>
                ))}
            </select>
        </div>
    );
};

export default DestinationSelect;
