import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import client from "../../../services/client";
import { Button, Checkbox, useToast, Alert, AlertIcon, Box } from "@chakra-ui/react";
import { ICONS } from "../../icons";
import ImageCapture from "./ImageCapture";
import { ACTIONS_SPACE, FormActions, FormLayout, FormSection, Span } from "../Form/FormLayout";
import InputField from "./InputField";
import ColorSelect from "../Form/ColorSelect";
import DestinationSelect from "../Form/DestinationSelect";
import { apiErrorMessage, digitsOnly, isValidCpf, validateFields } from "../../../utils/validation";
import { findUnauthorized } from "../../../utils/unauthorized";
import { useGoBack } from "../../../hooks/useGoBack";

// `unauthorized`: lista de não autorizados, para avisar quando o CPF digitado estiver nela.
const VisitorForm = ({ unauthorized = [], unauthorizedError = null, onShowUnauthorized }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const toast = useToast();

    const [isLoading, setIsLoading] = useState(false);
    const [scheduledVisitor, setScheduledVisitor] = useState(null);
    const [imageBase64, setImageBase64] = useState(null);
    const [onFoot, setOnFoot] = useState(false);
    const [cpf, setCpf] = useState("");
    const goBack = useGoBack("/guarda");

    // Autopreenchimento pela última visita com o mesmo CPF.
    const formRef = useRef(null);
    const lastLookupRef = useRef("");
    const [prefill, setPrefill] = useState({});
    const [prefillKey, setPrefillKey] = useState(0);
    const [lookup, setLookup] = useState({ status: "idle" });

    useEffect(() => {
        const visitor = location.state?.scheduledVisitor;
        if (visitor) {
            setScheduledVisitor(visitor);
            setOnFoot(!visitor.licensePlate);
            setCpf(visitor.idNumber || "");
        }
    }, [location.state]);

    const fieldValue = (name) => formRef.current?.elements.namedItem(name)?.value?.trim() ?? "";

    // Ao completar um CPF válido, busca a visita mais recente e preenche só
    // os campos ainda vazios. Tudo continua editável; a foto é sempre nova.
    const handleCpfChange = async (event) => {
        const cpf = digitsOnly(event.target.value);
        setCpf(cpf);
        if (scheduledVisitor || cpf.length !== 11 || !isValidCpf(cpf) || cpf === lastLookupRef.current) return;
        lastLookupRef.current = cpf;
        setLookup({ status: "loading" });
        try {
            const { data } = await client.get(`/entries/visitor-lookup/${cpf}`);
            const visitor = data.visitor;
            if (!visitor || lastLookupRef.current !== cpf) {
                setLookup({ status: visitor ? "idle" : "notfound" });
                return;
            }
            const keep = (name, value) => fieldValue(name) || value || "";
            const withVehicle = !onFoot && Boolean(visitor.licensePlate);
            setPrefill({
                name: keep("name", visitor.name),
                phoneNumber: keep("phoneNumber", visitor.phoneNumber),
                ...(withVehicle && {
                    carModel: keep("carModel", visitor.carModel),
                    licensePlate: keep("licensePlate", visitor.licensePlate),
                    color: keep("color", visitor.color),
                }),
            });
            // Última visita a pé: marca "A pé", salvo se a Guarda já começou a
            // preencher o veículo. Pode ser desmarcado se agora veio de carro.
            const typedVehicle = ["carModel", "licensePlate", "color"].some((name) => fieldValue(name));
            const markOnFoot = !visitor.licensePlate && !onFoot && !typedVehicle;
            if (markOnFoot) setOnFoot(true);
            setPrefillKey((key) => key + 1);
            setLookup({ status: "found", lastVisit: visitor.lastVisit, onFoot: markOnFoot });
        } catch {
            // Falha na busca não impede o cadastro manual.
            setLookup({ status: "idle" });
        }
    };

    const showError = (description) => toast({ title: "Verifique os dados", description, status: "error", duration: 6000, isClosable: true });

    const handleSubmit = async (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const data = Object.fromEntries(formData.entries());

        const errors = validateFields(data, {
            name: ["Nome", "name", true],
            idNumber: ["CPF", "cpf", true],
            phoneNumber: ["Telefone", "text", true],
            contactPerson: ["Contato", "text", true],
            target: ["Seção de destino", "text", true],
            ...(onFoot
                ? {}
                : {
                      carModel: ["Modelo", "text", true],
                      licensePlate: ["Placa", "plate", true],
                      color: ["Cor", "text", true],
                  }),
        });
        if (!imageBase64 && !scheduledVisitor?.imagePath) {
            errors.push("Capture ou envie a foto do visitante");
        }
        if (errors.length > 0) {
            showError(errors.join(" • "));
            return;
        }

        setIsLoading(true);
        const submitData = new FormData();
        Object.entries(data).forEach(([key, value]) => submitData.append(key, value));
        submitData.append("type", "Entrada");
        submitData.append("isVisitor", "true");
        submitData.append("onFoot", String(onFoot));

        if (imageBase64) {
            const blob = await fetch(imageBase64).then((res) => res.blob());
            submitData.append("image", blob, "visitor.jpg");
        }

        try {
            if (scheduledVisitor?.id) {
                await client.patch(`/entries/scheduled/${scheduledVisitor.id}/confirm`, submitData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            } else {
                await client.post("/entries", submitData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            }

            toast({
                title: "Registro Salvo",
                description: "A entrada do visitante foi registrada com sucesso.",
                status: "success",
                duration: 3000,
                isClosable: true,
            });
            navigate("/", { replace: true });
        } catch (error) {
            toast({
                title: "Erro ao Salvar",
                description: apiErrorMessage(error, "Não foi possível registrar a entrada. Tente novamente."),
                status: "error",
                duration: 6000,
                isClosable: true,
            });
        } finally {
            setIsLoading(false);
        }
    };

    const match = findUnauthorized(unauthorized, cpf);

    return (
        <form ref={formRef} key={scheduledVisitor?.id ?? "new"} onSubmit={handleSubmit} noValidate className={ACTIONS_SPACE}>
            {scheduledVisitor && (
                <Alert status="info" mb="4" rounded="md">
                    <AlertIcon />
                    <Box flex="1">
                        <strong>Confirmando agendamento:</strong> {scheduledVisitor.name}
                        <br />
                        <small>Agendado para: {new Date(scheduledVisitor.scheduledDate).toLocaleString("pt-BR")}</small>
                    </Box>
                </Alert>
            )}
            <FormLayout
                aside={
                    <FormSection title="Foto do Visitante" icon="foto" requiredMark>
                        <Span>
                            <ImageCapture onImageCapture={setImageBase64} />
                        </Span>
                    </FormSection>
                }
                actions={
                    <FormActions onCancel={goBack} isDisabled={isLoading}>
                        <Button
                            type="submit"
                            colorScheme="success"
                            leftIcon={<ICONS.entrada aria-hidden="true" />}
                            className="flex-1 sm:flex-none"
                            isLoading={isLoading}
                            loadingText="Salvando..."
                        >
                            {scheduledVisitor ? "Confirmar Entrada" : "Registrar Entrada"}
                        </Button>
                    </FormActions>
                }
            >
                {match && (
                    <div
                        role="alert"
                        className="flex flex-wrap items-center gap-3 rounded border-2 border-danger-500 bg-danger-100 text-danger-900 p-4"
                    >
                        <ICONS.aviso aria-hidden="true" className="text-2xl shrink-0" />
                        <div className="flex-1 min-w-[12rem]">
                            <p className="font-bold">CPF na lista de não autorizados</p>
                            <p>
                                {match.nome}
                                {match.observacao && `: ${match.observacao}`}
                            </p>
                        </div>
                        <Button
                            colorScheme="danger"
                            className="w-full sm:w-auto"
                            leftIcon={<ICONS.bloqueado aria-hidden="true" />}
                            onClick={() => onShowUnauthorized?.(match.CPF)}
                        >
                            Ver na lista
                        </Button>
                    </div>
                )}
                {unauthorizedError && (
                    <p role="alert" className="flex items-center gap-2 rounded border border-warning-400 bg-warning-100 text-warning-900 p-4">
                        <ICONS.aviso aria-hidden="true" className="shrink-0" />A lista de não autorizados não carregou: este CPF não está sendo
                        conferido.
                    </p>
                )}

                <FormSection title="Dados Pessoais" icon="nome">
                    <Span span={3}>
                        <InputField
                            id="idNumber"
                            name="idNumber"
                            label="CPF"
                            icon="documento"
                            mask="999.999.999-99"
                            inputMode="numeric"
                            defaultValue={scheduledVisitor?.idNumber}
                            onChange={handleCpfChange}
                            autoFocus={!scheduledVisitor}
                            required
                            requiredMark
                        />
                        {lookup.status === "loading" && <p className="mt-1 text-xs text-gray-600">Buscando visitas anteriores...</p>}
                        {lookup.status === "found" && (
                            <p className="mt-1 text-xs text-success-700">
                                Dados da última visita ({new Date(lookup.lastVisit).toLocaleDateString("pt-BR")}) preenchidos
                                {lookup.onFoot && ", que foi a pé"}. Confira antes de salvar.
                            </p>
                        )}
                        {lookup.status === "notfound" && <p className="mt-1 text-xs text-gray-600">Primeira visita deste CPF.</p>}
                    </Span>
                    <Span span={6}>
                        <InputField
                            key={`name-${prefillKey}`}
                            id="name"
                            name="name"
                            label="Nome Completo"
                            icon="nome"
                            maxLength={150}
                            defaultValue={prefill.name ?? scheduledVisitor?.name}
                            className="capitalize"
                            required
                            requiredMark
                        />
                    </Span>
                    <Span span={3}>
                        <InputField
                            key={`phone-${prefillKey}`}
                            id="phoneNumber"
                            name="phoneNumber"
                            label="Telefone"
                            icon="telefone"
                            mask="(99) 99999-9999"
                            inputMode="numeric"
                            defaultValue={prefill.phoneNumber ?? scheduledVisitor?.phoneNumber}
                            required
                            requiredMark
                        />
                    </Span>
                </FormSection>

                <FormSection
                    title="Dados do Veículo"
                    icon="veiculo"
                    action={
                        <Checkbox isChecked={onFoot} onChange={(event) => setOnFoot(event.target.checked)} colorScheme="brand" size="lg">
                            A pé (sem veículo)
                        </Checkbox>
                    }
                >
                    {onFoot ? (
                        <p className="col-span-12 text-sm text-gray-600">Visitante a pé: os dados do veículo não serão registrados.</p>
                    ) : (
                        <>
                            <Span span={5}>
                                <InputField
                                    key={`model-${prefillKey}`}
                                    id="carModel"
                                    name="carModel"
                                    label="Modelo"
                                    icon="veiculo"
                                    maxLength={50}
                                    defaultValue={prefill.carModel ?? scheduledVisitor?.carModel}
                                    required
                                    requiredMark
                                />
                            </Span>
                            <Span span={3}>
                                <InputField
                                    key={`plate-${prefillKey}`}
                                    id="licensePlate"
                                    name="licensePlate"
                                    label="Placa"
                                    icon="veiculo"
                                    maxLength={8}
                                    placeholder="ABC1D23"
                                    defaultValue={prefill.licensePlate ?? scheduledVisitor?.licensePlate}
                                    className="uppercase"
                                    required
                                    requiredMark
                                />
                            </Span>
                            <Span span={4}>
                                <ColorSelect
                                    key={`color-${prefillKey}`}
                                    defaultValue={prefill.color ?? scheduledVisitor?.color}
                                    required
                                    requiredMark
                                />
                            </Span>
                        </>
                    )}
                </FormSection>

                <FormSection title="Dados do Destino" icon="destino">
                    <Span span={6}>
                        <InputField
                            id="contactPerson"
                            name="contactPerson"
                            label="Contato"
                            icon="contato"
                            maxLength={100}
                            defaultValue={scheduledVisitor?.contactPerson}
                            required
                            requiredMark
                        />
                    </Span>
                    {/* Seções cadastradas pela S2; um destino antigo do agendamento continua aparecendo. */}
                    <Span span={6}>
                        <DestinationSelect
                            id="target"
                            name="target"
                            label="Seção de Destino"
                            required
                            defaultValue={scheduledVisitor?.target || ""}
                            requiredMark
                        />
                    </Span>
                </FormSection>
            </FormLayout>
        </form>
    );
};

export default VisitorForm;
