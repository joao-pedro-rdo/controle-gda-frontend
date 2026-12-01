import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ICONS } from "../../icons";
import client from "../../../services/client";
import { Button, Checkbox, useToast } from "@chakra-ui/react";
import { ACTIONS_SPACE, FormActions, FormLayout, FormSection, Span } from "../Form/FormLayout";
import InputField from "./InputField";
import ColorSelect from "../Form/ColorSelect";
import DestinationSelect from "../Form/DestinationSelect";
import { apiErrorMessage, formatCpf, validateFields } from "../../../utils/validation";
import { localDateInput, localTimeInput } from "../../../utils/dates";
import { useGoBack } from "../../../hooks/useGoBack";

// Cria um agendamento ou, com `toEdit`, edita um agendamento pendente.
// No modo edição chama `onSaved` em vez de navegar.
const ScheduleVisitorForm = ({ toEdit = null, onSaved, onCancel }) => {
    const navigate = useNavigate();
    const toast = useToast();
    const isEdit = Boolean(toEdit);
    const scheduledAt = toEdit?.scheduledDate ? new Date(toEdit.scheduledDate) : null;
    const [isLoading, setIsLoading] = useState(false);
    const goBack = useGoBack();
    const [onFoot, setOnFoot] = useState(isEdit && !toEdit.licensePlate);

    const handleSubmit = async (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const { scheduleDate, scheduleTime, ...data } = Object.fromEntries(formData.entries());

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
        const scheduledDate = new Date(`${scheduleDate}T${scheduleTime}`);
        if (!scheduleDate || !scheduleTime || isNaN(scheduledDate.getTime())) {
            errors.unshift("Informe data e hora do agendamento");
        } else if (scheduledDate <= new Date()) {
            errors.unshift("A data e hora do agendamento deve ser futura");
        }
        if (errors.length > 0) {
            toast({ title: "Verifique os dados", description: errors.join(" • "), status: "error", duration: 6000, isClosable: true });
            return;
        }

        const payload = { ...data, onFoot, scheduledDate: scheduledDate.toISOString() };
        setIsLoading(true);
        try {
            if (isEdit) {
                const response = await client.put(`/entries/scheduled/${toEdit.id}`, payload);
                toast({ title: "Agendamento atualizado", status: "success", duration: 3000, isClosable: true });
                onSaved?.(response.data?.agendamento);
            } else {
                await client.post("/entries/schedule", payload);
                toast({
                    title: "Agendamento Realizado",
                    description: "O visitante foi agendado com sucesso.",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                });
                navigate("/", { replace: true });
            }
        } catch (error) {
            toast({
                title: isEdit ? "Erro ao atualizar" : "Erro no Agendamento",
                description: apiErrorMessage(error, "Não foi possível salvar o agendamento. Tente novamente."),
                status: "error",
                duration: 5000,
                isClosable: true,
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate className={isEdit ? "" : ACTIONS_SPACE}>
            <FormLayout
                aside={
                    !isEdit && (
                        <FormSection title="Atenção" icon="info" tone="info">
                            <p className="col-span-12 text-brand-800">A foto do visitante será capturada pela guarda no momento da entrada.</p>
                        </FormSection>
                    )
                }
                actions={
                    <FormActions onCancel={isEdit ? onCancel : goBack} isDisabled={isLoading} embedded={isEdit}>
                        <Button
                            type="submit"
                            colorScheme="brand"
                            leftIcon={isEdit ? <ICONS.salvar aria-hidden="true" /> : <ICONS.agendamento aria-hidden="true" />}
                            className="flex-1 sm:flex-none"
                            isLoading={isLoading}
                            loadingText={isEdit ? "Salvando..." : "Agendando..."}
                        >
                            {isEdit ? "Salvar Alterações" : "Agendar Visitante"}
                        </Button>
                    </FormActions>
                }
            >
                <FormSection title="Dados do Agendamento" icon="agendamento">
                    <Span span={6}>
                        <InputField
                            id="scheduleDate"
                            name="scheduleDate"
                            label="Data"
                            icon="data"
                            type="date"
                            required
                            min={localDateInput()}
                            defaultValue={scheduledAt ? localDateInput(scheduledAt) : undefined}
                            requiredMark
                        />
                    </Span>
                    <Span span={6}>
                        <InputField
                            id="scheduleTime"
                            name="scheduleTime"
                            label="Hora"
                            icon="horario"
                            type="time"
                            required
                            defaultValue={scheduledAt ? localTimeInput(scheduledAt) : undefined}
                            requiredMark
                        />
                    </Span>
                </FormSection>

                <FormSection title="Dados Pessoais" icon="nome">
                    <Span span={6}>
                        <InputField
                            id="name"
                            name="name"
                            label="Nome Completo"
                            icon="nome"
                            placeholder="Nome completo do visitante"
                            maxLength="150"
                            className="capitalize"
                            required
                            defaultValue={toEdit?.name}
                            requiredMark
                        />
                    </Span>
                    <Span span={3}>
                        <InputField
                            id="idNumber"
                            name="idNumber"
                            label="CPF"
                            icon="documento"
                            mask="999.999.999-99"
                            inputMode="numeric"
                            placeholder="000.000.000-00"
                            title="Digite um CPF válido (000.000.000-00)"
                            required
                            defaultValue={toEdit ? formatCpf(toEdit.idNumber) : undefined}
                            requiredMark
                        />
                    </Span>
                    <Span span={3}>
                        <InputField
                            id="phoneNumber"
                            name="phoneNumber"
                            label="Telefone"
                            icon="telefone"
                            mask="(99) 99999-9999"
                            placeholder="(11) 99999-9999"
                            title="Digite um telefone válido (DD) 9XXXX-XXXX"
                            required
                            defaultValue={toEdit?.phoneNumber || undefined}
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
                        <p className="col-span-12 text-sm text-gray-600">Visitante a pé: sem dados de veículo.</p>
                    ) : (
                        <>
                            <Span span={5}>
                                <InputField
                                    id="carModel"
                                    name="carModel"
                                    label="Modelo"
                                    icon="veiculo"
                                    maxLength="50"
                                    required
                                    defaultValue={toEdit?.carModel || undefined}
                                    requiredMark
                                />
                            </Span>
                            <Span span={3}>
                                <InputField
                                    id="licensePlate"
                                    name="licensePlate"
                                    label="Placa"
                                    icon="veiculo"
                                    placeholder="ABC1234 ou ABC1D23"
                                    maxLength="8"
                                    className="uppercase"
                                    required
                                    defaultValue={toEdit?.licensePlate || undefined}
                                    requiredMark
                                />
                            </Span>
                            <Span span={4}>
                                <ColorSelect required defaultValue={toEdit?.color || ""} requiredMark />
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
                            maxLength="100"
                            required
                            defaultValue={toEdit?.contactPerson || undefined}
                            requiredMark
                        />
                    </Span>
                    <Span span={6}>
                        <DestinationSelect
                            id="target"
                            name="target"
                            label="Seção de Destino"
                            required
                            defaultValue={toEdit?.target || ""}
                            requiredMark
                        />
                    </Span>
                </FormSection>
            </FormLayout>
        </form>
    );
};

export default ScheduleVisitorForm;
