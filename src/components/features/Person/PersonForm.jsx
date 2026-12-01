import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Checkbox, useToast } from "@chakra-ui/react";
import client from "../../../services/client";
import FieldLabel from "../../FieldLabel";
import { FIELD_CLASS } from "../../fieldClass";
import { ICONS } from "../../icons";
import { ACTIONS_SPACE, FormActions, FormLayout, FormSection, Span } from "../Form/FormLayout";
import ImageCapture from "../Visitor/ImageCapture";
import InputField from "../Visitor/InputField";
import ColorSelect from "../Form/ColorSelect";
import DestinationSelect from "../Form/DestinationSelect";
import VisitorImage from "../../VisitorImage";
import PersonVehicles from "./PersonVehicles";
import { PERSON_KINDS } from "./personKinds";
import { downloadQr } from "../../../utils/qr";
import { apiErrorMessage, digitsOnly, formatCpf, validateFields } from "../../../utils/validation";
import { useGoBack } from "../../../hooks/useGoBack";

const VEHICLE_RULES = {
    vehiclePlate: ["Placa", "plate", true],
    vehicleModel: ["Modelo do veículo", "text", true],
    vehicleColor: ["Cor do veículo", "text", true],
};

const selectClass = `mt-1 ${FIELD_CLASS}`;

// Cadastro e edição de militar ou permissionário.
const PersonForm = ({ kind, id }) => {
    const config = PERSON_KINDS[kind];
    const navigate = useNavigate();
    const goBack = useGoBack(config.listPath);
    const toast = useToast();
    const [person, setPerson] = useState(null);
    const [loadError, setLoadError] = useState(null);
    const [pgs, setPgs] = useState([]);
    const [saving, setSaving] = useState(false);
    const [withVehicle, setWithVehicle] = useState(false);
    const [image, setImage] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);
    const isEdit = Boolean(id);

    const notify = useCallback(
        (status, title, description) => toast({ status, title, description, duration: status === "error" ? 7000 : 3000, isClosable: true }),
        [toast],
    );

    const load = useCallback(async () => {
        if (!id) return;
        try {
            const { data } = await client.get(`${config.api}/${id}`);
            setPerson(data);
            setLoadError(null);
        } catch (error) {
            setLoadError(apiErrorMessage(error, "Não foi possível carregar o cadastro."));
        }
    }, [config.api, id]);

    useEffect(() => {
        setPerson(null);
        setImage(null);
        setRemoveImage(false);
        setWithVehicle(false);
        load();
    }, [load]);

    useEffect(() => {
        if (kind !== "militar") return;
        client
            .get("/militares/pgs")
            .then(({ data }) => setPgs(data))
            .catch((error) => notify("error", "Erro ao carregar P/G", apiErrorMessage(error, "Recarregue a página.")));
    }, [kind, notify]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const data = Object.fromEntries(form.entries());

        const rules = { ...config.rules, ...(withVehicle ? VEHICLE_RULES : {}) };
        if (withVehicle) rules.driverLicense = ["CNH", "cnh", true];
        const errors = validateFields(data, rules);
        if (errors.length > 0) {
            notify("error", "Verifique os dados", errors.join(" • "));
            return;
        }

        // Máscara vazia ("___.___") não é um CPF/CNH.
        const payload = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            payload.append(key, ["CPF", "driverLicense"].includes(key) ? digitsOnly(value) : value);
        });
        if (removeImage && !image) payload.append("removeImage", "true");

        setSaving(true);
        try {
            if (image) {
                const blob = await (await fetch(image)).blob();
                const extension = blob.type.split("/")[1] === "png" ? "png" : blob.type.split("/")[1] || "jpg";
                payload.append("image", blob, `foto.${extension === "jpeg" ? "jpg" : extension}`);
            }
            if (isEdit) {
                const { data: saved } = await client.patch(`${config.api}/${id}`, payload);
                if (saved.mergedInto) {
                    notify("success", "Cadastros unificados", "Os veículos passaram para o militar que já tinha este CPF.");
                    navigate(`${config.formPath}/${saved.mergedInto}`, { replace: true });
                    return;
                }
                setPerson(saved);
                setImage(null);
                setRemoveImage(false);
                notify("success", `${config.one} salvo`);
            } else {
                const { data: saved } = await client.post(config.api, payload);
                notify("success", `${config.one} cadastrado`);
                navigate(`${config.formPath}/${saved.id}`, { replace: true });
            }
        } catch (error) {
            notify("error", "Erro ao salvar", apiErrorMessage(error, "Não foi possível salvar. Tente novamente."));
        } finally {
            setSaving(false);
        }
    };

    if (loadError) {
        return (
            <p className="bg-danger-50 border border-danger-200 rounded-lg p-4 text-danger-800 flex items-center gap-2">
                <ICONS.aviso aria-hidden="true" className="shrink-0" /> {loadError}
            </p>
        );
    }
    if (isEdit && !person) return <p className="text-gray-600">Carregando...</p>;

    const value = person || {};
    const photo = removeImage ? null : value.imagePath;

    return (
        <div className={`space-y-4 ${ACTIONS_SPACE}`}>
            {isEdit && !value.active && (
                <p className="bg-warning-100 text-warning-900 font-semibold rounded-lg p-4 flex items-center gap-2">
                    <ICONS.aviso aria-hidden="true" className="shrink-0" />
                    Cadastro inativo: o QR não registra entrada nem saída.
                </p>
            )}
            {isEdit && !value.CPF && (
                <p className="bg-warning-100 text-warning-900 rounded-lg p-4 flex items-center gap-2">
                    <ICONS.aviso aria-hidden="true" className="shrink-0" />
                    CPF pendente. Se o CPF informado já for de outro militar, os veículos passam para ele.
                </p>
            )}

            <form key={`${value.id ?? "novo"}-${pgs.length}-${value.updatedAt ?? ""}`} onSubmit={handleSubmit} noValidate>
                <FormLayout
                    aside={
                        <FormSection title="Foto" icon="foto">
                            {photo && !image && (
                                <div className="col-span-12 flex flex-col items-center gap-2">
                                    <VisitorImage key={photo} imagePath={photo} alt={`Foto de ${value.completeName}`} boxSize="192px" />
                                    <Button
                                        size="sm"
                                        colorScheme="danger"
                                        variant="outline"
                                        leftIcon={<ICONS.excluir aria-hidden="true" />}
                                        onClick={() => setRemoveImage(true)}
                                    >
                                        Remover foto atual
                                    </Button>
                                </div>
                            )}
                            <Span>
                                <ImageCapture onImageCapture={setImage} showImportFromSystem={false} />
                            </Span>
                        </FormSection>
                    }
                    actions={
                        <FormActions
                            onCancel={goBack}
                            isDisabled={saving}
                            extra={
                                isEdit &&
                                value.CPF && (
                                    <Button
                                        colorScheme="brand"
                                        variant="outline"
                                        leftIcon={<ICONS.qr aria-hidden="true" />}
                                        className="w-full"
                                        onClick={() => downloadQr(kind, value.CPF, `${config.label(value)}_${value.CPF}`)}
                                    >
                                        Baixar QR do crachá
                                    </Button>
                                )
                            }
                        >
                            <Button
                                type="submit"
                                colorScheme="brand"
                                leftIcon={<ICONS.salvar aria-hidden="true" />}
                                className="flex-1 sm:flex-none"
                                isLoading={saving}
                                loadingText="Salvando..."
                            >
                                {isEdit ? "Salvar Alterações" : `Cadastrar ${config.one}`}
                            </Button>
                        </FormActions>
                    }
                >
                    <FormSection title="Dados Pessoais" icon="nome">
                        {kind === "militar" && (
                            <>
                                <Span span={3}>
                                    <div>
                                        <FieldLabel htmlFor="pg" requiredMark>
                                            P/G
                                        </FieldLabel>
                                        <select id="pg" name="pg" defaultValue={value.pg || ""} className={selectClass}>
                                            <option value="">Selecione...</option>
                                            {pgs.map((pg) => (
                                                <option key={pg} value={pg}>
                                                    {pg}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </Span>
                                <Span span={3}>
                                    <InputField
                                        id="warName"
                                        name="warName"
                                        label="Nome de Guerra"
                                        icon="nome"
                                        maxLength="100"
                                        defaultValue={value.warName}
                                        requiredMark
                                    />
                                </Span>
                            </>
                        )}
                        <Span span={kind === "militar" ? 6 : 8}>
                            <InputField
                                id="completeName"
                                name="completeName"
                                label="Nome Completo"
                                icon="nome"
                                maxLength="150"
                                defaultValue={value.completeName}
                                requiredMark
                            />
                        </Span>
                        <Span span={4}>
                            <InputField
                                id="CPF"
                                name="CPF"
                                label="CPF"
                                icon="documento"
                                mask="999.999.999-99"
                                inputMode="numeric"
                                placeholder="000.000.000-00"
                                defaultValue={formatCpf(value.CPF)}
                                requiredMark
                            />
                        </Span>
                        <Span span={4}>
                            <InputField
                                id="driverLicense"
                                name="driverLicense"
                                icon="documento"
                                label={withVehicle || value.vehicles?.length > 0 ? "CNH (obrigatória com veículo)" : "CNH"}
                                mask="99999999999"
                                maskChar={null}
                                inputMode="numeric"
                                placeholder="11 dígitos"
                                defaultValue={value.driverLicense || ""}
                                requiredMark={withVehicle || value.vehicles?.length > 0}
                            />
                        </Span>
                        <Span span={4}>
                            <InputField
                                id="phoneNumber"
                                name="phoneNumber"
                                label="Telefone"
                                icon="telefone"
                                maxLength="30"
                                inputMode="tel"
                                placeholder="(11) 99999-9999"
                                defaultValue={value.phoneNumber || ""}
                            />
                        </Span>
                        {kind !== "militar" && (
                            <Span span={4}>
                                <InputField id="local" name="local" label="Local" icon="destino" maxLength="100" defaultValue={value.local || ""} />
                            </Span>
                        )}
                    </FormSection>

                    {kind === "militar" && (
                        <FormSection title="Lotação" icon="destino">
                            <Span span={4}>
                                <InputField id="company" name="company" label="Esquadrão" maxLength="10" defaultValue={value.company || ""} />
                            </Span>
                            <Span span={8}>
                                <DestinationSelect label="Seção de Lotação" defaultValue={value.section || ""} />
                            </Span>
                        </FormSection>
                    )}

                    {!isEdit && (
                        <FormSection
                            title="Veículo"
                            icon="veiculo"
                            action={
                                <Checkbox isChecked={withVehicle} onChange={(e) => setWithVehicle(e.target.checked)} colorScheme="brand" size="lg">
                                    Cadastrar um veículo junto
                                </Checkbox>
                            }
                        >
                            {withVehicle ? (
                                <>
                                    <Span span={5}>
                                        <InputField id="vehicleModel" name="vehicleModel" label="Modelo" icon="veiculo" maxLength="50" requiredMark />
                                    </Span>
                                    <Span span={3}>
                                        <InputField
                                            id="vehiclePlate"
                                            name="vehiclePlate"
                                            label="Placa"
                                            icon="veiculo"
                                            placeholder="ABC1234 ou ABC1D23"
                                            maxLength="8"
                                            className="uppercase"
                                            requiredMark
                                        />
                                    </Span>
                                    <Span span={4}>
                                        <ColorSelect id="vehicleColor" name="vehicleColor" requiredMark />
                                    </Span>
                                </>
                            ) : (
                                <p className="col-span-12 text-sm text-gray-600">Marque a opção acima para cadastrar um veículo junto.</p>
                            )}
                        </FormSection>
                    )}
                </FormLayout>
            </form>

            {isEdit && <PersonVehicles kind={kind} person={value} onChanged={load} />}
        </div>
    );
};

export default PersonForm;
