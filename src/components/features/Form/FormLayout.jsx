import { Button } from "@chakra-ui/react";
import { ICONS } from "../../icons";

// Padrão das telas de cadastro: seções à esquerda, coluna lateral (foto ou
// orientação) à direita no computador e embaixo em telas menores.

// No celular as ações ficam fixas embaixo; quem envolve o formulário reserva este espaço.
export const ACTIONS_SPACE = "pb-40 sm:pb-0";

const SPANS = {
    3: "sm:col-span-6 lg:col-span-3",
    4: "sm:col-span-6 lg:col-span-4",
    5: "sm:col-span-6 lg:col-span-5",
    6: "sm:col-span-6",
    8: "lg:col-span-8",
    12: "",
};

// Largura do campo, em 12 colunas.
export const Span = ({ span = 12, children }) => <div className={`col-span-12 min-w-0 ${SPANS[span]}`}>{children}</div>;

export const FormSection = ({ title, icon, requiredMark = false, action, tone = "white", children }) => {
    const Icon = icon ? ICONS[icon] : null;
    const look = tone === "info" ? "bg-brand-50 border-brand-200" : "bg-white border-gray-200";
    return (
        <section className={`${look} border rounded shadow-sm px-4 sm:px-5 pb-5`}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 min-h-[52px] py-2 mb-4 border-b border-gray-200">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-800">
                    {Icon && <Icon aria-hidden="true" className="text-brand-500 shrink-0" />}
                    {title}
                    {requiredMark && <span aria-hidden="true" className="text-danger-600">*</span>}
                </h2>
                {action}
            </div>
            <div className="grid grid-cols-12 gap-4">{children}</div>
        </section>
    );
};

// `embedded`: dentro de um modal, onde as ações não podem ficar fixas na tela.
// `extra`: ação secundária (ex.: baixar QR), em linha própria no celular.
export const FormActions = ({ onCancel, isDisabled = false, embedded = false, extra, children }) => (
    <div
        className={
            embedded
                ? "flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3"
                : "fixed inset-x-0 bottom-0 z-10 sm:static flex flex-wrap items-center sm:justify-end gap-2 sm:gap-3 bg-white border-t sm:border border-gray-200 sm:rounded px-3 sm:px-5 py-3 shadow-sm print:hidden"
        }
    >
        <span className="hidden sm:inline mr-auto text-sm text-gray-600">
            <span aria-hidden="true" className="text-danger-600">*</span> campo obrigatório
        </span>
        {extra && <div className="w-full sm:w-auto">{extra}</div>}
        <Button
            type="button"
            leftIcon={<ICONS.cancelar aria-hidden="true" />}
            onClick={onCancel}
            isDisabled={isDisabled}
        >
            Cancelar
        </Button>
        {children}
    </div>
);

export const FormLayout = ({ aside, actions, children }) => (
    <div className={`grid gap-4 items-start ${aside ? "xl:grid-cols-[minmax(0,1fr)_300px]" : ""}`}>
        <div className="grid gap-4 min-w-0">{children}</div>
        {aside && <div className="grid gap-4 min-w-0 xl:sticky xl:top-4">{aside}</div>}
        <div className="xl:col-span-full min-w-0">{actions}</div>
    </div>
);
