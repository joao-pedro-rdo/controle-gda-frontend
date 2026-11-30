import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Button, useToast } from "@chakra-ui/react";
import client from "../../../services/client";
import FormSection from "../Visitor/FormSection";
import InputField from "../Visitor/InputField";
import ColorSelect from "../Form/ColorSelect";
import OwnerPicker from "./OwnerPicker";
import { PERSON_KINDS } from "../Person/personKinds";
import { downloadQr } from "../../../utils/qr";
import { apiErrorMessage, validateFields } from "../../../utils/validation";
import { OWNER_LABELS } from "../../../utils/access";

function ownerFromQuery(query) {
    const type = query.get("ownerType");
    const id = Number(query.get("ownerId"));
    return PERSON_KINDS[type] && id > 0 ? { type, id } : null;
}

const VehicleForm = () => {
    const { id } = useParams();
    const [query] = useSearchParams();
    const navigate = useNavigate();
    const toast = useToast();
    const [vehicle, setVehicle] = useState(null);
    const [loadError, setLoadError] = useState(null);
    const [owner, setOwner] = useState(() => ownerFromQuery(query));
    const [changingOwner, setChangingOwner] = useState(false);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        if (!id) return;
        try {
            const { data } = await client.get(`/vehicles/${id}`);
            setVehicle(data);
            setLoadError(null);
        } catch (error) {
            setLoadError(apiErrorMessage(error, "Não foi possível carregar o veículo."));
        }
    }, [id]);

    useEffect(() => {
        setVehicle(null);
        load();
    }, [load]);

    const fail = (error, fallback) =>
        toast({ status: "error", title: "Erro ao salvar", description: apiErrorMessage(error, fallback), duration: 6000, isClosable: true });

    const handleSubmit = async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget).entries());
        const errors = validateFields(data, {
            carModel: ["Modelo", "text", true],
            licensePlate: ["Placa", "plate", true],
            color: ["Cor", "text", true],
        });
        if (!id && !owner) errors.push("Escolha o dono do veículo");
        if (errors.length > 0) {
            toast({ title: "Verifique os dados", description: errors.join(" • "), status: "error", duration: 6000, isClosable: true });
            return;
        }

        setSaving(true);
        try {
            if (id) {
                await client.patch(`/vehicles/${id}`, data);
                await load();
            } else {
                const response = await client.post("/vehicles", { ...data, ownerType: owner.type, ownerId: owner.id });
                navigate(`/veiculos/${response.data.id}`, { replace: true });
            }
            toast({ title: "Veículo salvo", status: "success", duration: 3000, isClosable: true });
        } catch (error) {
            fail(error, "Não foi possível salvar o veículo. Tente novamente.");
        } finally {
            setSaving(false);
        }
    };

    const saveOwner = async () => {
        setSaving(true);
        try {
            await client.put(`/vehicles/${id}/owner`, { ownerType: owner.type, ownerId: owner.id });
            toast({ title: "Dono atualizado", status: "success", duration: 3000, isClosable: true });
            setChangingOwner(false);
            setOwner(null);
            await load();
        } catch (error) {
            fail(error, "Não foi possível trocar o dono.");
        } finally {
            setSaving(false);
        }
    };

    if (loadError) return <p className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">{loadError}</p>;
    if (id && !vehicle) return <p className="text-gray-600">Carregando...</p>;

    const value = vehicle || {};

    return (
        <div className="space-y-6">
            {vehicle && !vehicle.active && (
                <p className="bg-orange-100 text-orange-900 font-semibold rounded-lg p-4">
                    Veículo inativo: o QR não registra entrada.
                </p>
            )}

            {/* key remonta o form quando os dados chegam: o InputMask ignora mudanças em defaultValue */}
            <form
                key={value.id ?? "new"}
                onSubmit={handleSubmit}
                noValidate
                className="bg-white shadow-sm border border-gray-200 rounded-lg p-6"
            >
                {!id && (
                    <FormSection title="Dono">
                        <div className="col-span-1 md:col-span-2 lg:col-span-4">
                            <OwnerPicker value={owner} onChange={setOwner} />
                        </div>
                    </FormSection>
                )}
                <FormSection title="Dados do Veículo">
                    <InputField id="carModel" name="carModel" label="Modelo" defaultValue={value.carModel} maxLength="50" required />
                    <InputField
                        id="licensePlate"
                        name="licensePlate"
                        label="Placa"
                        placeholder="ABC1234 ou ABC1D23"
                        maxLength="8"
                        className="uppercase"
                        defaultValue={value.licensePlate}
                        required
                    />
                    <ColorSelect defaultValue={value.color} required />
                </FormSection>
                {id && (
                    <p className="text-sm text-gray-600 mt-3">Trocar a placa muda o QR: baixe e cole o adesivo novo.</p>
                )}
                <div className="flex flex-wrap items-center justify-end gap-3 mt-8 pt-4 border-t">
                    {vehicle && (
                        <Button
                            colorScheme="green"
                            variant="outline"
                            onClick={() => downloadQr("vehicle", vehicle.licensePlate, vehicle.licensePlate)}
                        >
                            Baixar QR do adesivo
                        </Button>
                    )}
                    <Button type="submit" colorScheme="red" isLoading={saving} loadingText="Salvando...">
                        {id ? "Salvar Alterações" : "Cadastrar Veículo"}
                    </Button>
                </div>
            </form>

            {vehicle && (
                <section className="bg-white shadow-sm border border-gray-200 rounded-lg p-6">
                    <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Dono</h2>
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="flex-1">
                            {vehicle.owner ? (
                                <>
                                    <strong>{vehicle.owner.name}</strong> ({OWNER_LABELS[vehicle.owner.type]})
                                    {!vehicle.owner.active && " - inativo"}
                                </>
                            ) : (
                                <span className="text-red-700 font-semibold">
                                    Sem dono vinculado: não registra no leitor
                                </span>
                            )}
                        </span>
                        <Button variant="outline" onClick={() => { setChangingOwner((open) => !open); setOwner(null); }}>
                            {changingOwner ? "Cancelar" : vehicle.owner ? "Transferir" : "Vincular dono"}
                        </Button>
                    </div>
                    {changingOwner && (
                        <div className="mt-4 space-y-3">
                            <OwnerPicker value={owner} onChange={setOwner} />
                            <Button colorScheme="red" isDisabled={!owner} isLoading={saving} onClick={saveOwner}>
                                Confirmar novo dono
                            </Button>
                        </div>
                    )}
                    {vehicle.ownerChanges?.length > 0 && (
                        <div className="mt-5">
                            <h3 className="text-sm font-semibold text-gray-700">Histórico</h3>
                            <ul className="text-sm text-gray-600 mt-1">
                                {vehicle.ownerChanges.map((change) => (
                                    <li key={change.id}>
                                        {format(new Date(change.createdAt), "dd/MM/yyyy HH:mm")}: {change.previousOwner || "sem dono"} →{" "}
                                        {change.newOwner} (por {change.changedBy})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
};

export default VehicleForm;
