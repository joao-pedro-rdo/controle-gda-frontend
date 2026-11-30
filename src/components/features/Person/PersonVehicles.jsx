import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Input, useToast } from "@chakra-ui/react";
import client from "../../../services/client";
import { downloadQr } from "../../../utils/qr";
import { apiErrorMessage, isValidPlate } from "../../../utils/validation";
import { OWNER_LABELS } from "../../../utils/access";
import RowAction from "../../RowAction";
import StatusBadge from "../../StatusBadge";
import { ICONS } from "../../icons";

// Veículos de um militar/permissionário, com vínculo de um já cadastrado.
const PersonVehicles = ({ kind, person, onChanged }) => {
    const toast = useToast();
    const [plate, setPlate] = useState("");
    const [found, setFound] = useState(null);
    const [busy, setBusy] = useState(false);

    const fail = (error, fallback) =>
        toast({ status: "error", title: apiErrorMessage(error, fallback), duration: 6000, isClosable: true });

    const search = async (event) => {
        event.preventDefault();
        setFound(null);
        if (!isValidPlate(plate)) {
            toast({ status: "error", title: "Placa inválida (ABC1234 ou ABC1D23)", duration: 4000, isClosable: true });
            return;
        }
        setBusy(true);
        try {
            const { data } = await client.get(`/vehiclebyplate/${encodeURIComponent(plate.trim())}`);
            setFound(data);
        } catch (error) {
            fail(error, "Veículo não encontrado");
        } finally {
            setBusy(false);
        }
    };

    const link = async () => {
        setBusy(true);
        try {
            await client.put(`/vehicles/${found.id}/owner`, { ownerType: kind, ownerId: person.id });
            toast({ status: "success", title: "Veículo vinculado", duration: 3000, isClosable: true });
            setFound(null);
            setPlate("");
            onChanged();
        } catch (error) {
            fail(error, "Não foi possível vincular");
        } finally {
            setBusy(false);
        }
    };

    const vehicles = person.vehicles || [];

    return (
        <section className="bg-white shadow-sm border border-gray-200 rounded-lg p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Veículos</h2>
                <Button
                    as={Link}
                    to={`/veiculos?ownerType=${kind}&ownerId=${person.id}`}
                    size="sm"
                    colorScheme="brand"
                    leftIcon={<ICONS.novo aria-hidden="true" />}
                    isDisabled={!person.active}
                >
                    Cadastrar novo veículo
                </Button>
            </div>

            {vehicles.length === 0 && (
                <p className="text-gray-600 flex items-center gap-2">
                    <ICONS.vazio aria-hidden="true" /> Nenhum veículo vinculado.
                </p>
            )}
            <ul className="divide-y divide-gray-200">
                {vehicles.map((vehicle) => (
                    <li key={vehicle.id} className="py-3 flex flex-wrap items-center gap-3">
                        <strong>{vehicle.licensePlate}</strong>
                        <span className="flex-1">
                            {vehicle.carModel} - {vehicle.color}
                        </span>
                        {!vehicle.active && <StatusBadge icon="aviso" colorScheme="warning">Inativo</StatusBadge>}
                        <RowAction
                            icon="qr"
                            label="QR Code"
                            colorScheme="brand"
                            onClick={() => downloadQr("vehicle", vehicle.licensePlate, vehicle.licensePlate)}
                        />
                        <RowAction icon="editar" label="Editar" colorScheme="brand" as={Link} to={`/veiculos/${vehicle.id}`} />
                    </li>
                ))}
            </ul>

            {person.active && (
                <form onSubmit={search} className="mt-5 pt-4 border-t flex flex-wrap items-end gap-3">
                    <div>
                        <label htmlFor="linkPlate" className="block text-sm font-medium text-gray-700">
                            Vincular veículo existente
                        </label>
                        <Input
                            id="linkPlate"
                            value={plate}
                            onChange={(event) => setPlate(event.target.value.toUpperCase())}
                            placeholder="Placa"
                            maxLength={8}
                            w="180px"
                        />
                    </div>
                    <Button type="submit" variant="outline" colorScheme="brand" leftIcon={<ICONS.buscar aria-hidden="true" />} isLoading={busy && !found}>
                        Buscar
                    </Button>
                </form>
            )}
            {found && (
                <div className="mt-3 bg-gray-50 rounded-lg p-4 flex flex-wrap items-center gap-3">
                    <span className="flex-1">
                        <strong>{found.licensePlate}</strong> {found.carModel} - {found.color}
                        <br />
                        {found.owner
                            ? `Dono atual: ${found.owner.name} (${OWNER_LABELS[found.owner.type]})`
                            : "Sem dono vinculado"}
                    </span>
                    <Button
                        colorScheme={found.owner ? "warning" : "brand"}
                        variant={found.owner ? "outline" : "solid"}
                        leftIcon={found.owner ? <ICONS.transferir aria-hidden="true" /> : <ICONS.confirmar aria-hidden="true" />}
                        onClick={link}
                        isLoading={busy}
                    >
                        {found.owner ? "Transferir para este cadastro" : "Vincular"}
                    </Button>
                </div>
            )}
        </section>
    );
};

export default PersonVehicles;
