import { ICONS } from "../icons";

// Modo do leitor: cada leitura registra entrada ou saída até a Guarda trocar.
const MODES = [
    { value: "Entrada", icon: ICONS.entrada, shape: "rounded-l-full" },
    { value: "Saída", icon: ICONS.saida, shape: "rounded-r-full" },
];

// As duas bordas seguem o modo atual, para a pílula ser lida como uma peça só.
const COLORS = {
    Entrada: { border: "border-success-500", selected: "bg-success-500 text-white", hover: "hover:bg-success-50" },
    Saída: { border: "border-danger-500", selected: "bg-danger-500 text-white", hover: "hover:bg-danger-50" },
};

const AccessModeToggle = ({ mode, onChange }) => {
    const color = COLORS[mode] || COLORS.Entrada;
    return (
        <div className="flex w-full max-w-[480px]" role="radiogroup" aria-label="Modo do leitor">
            {MODES.map(({ value, icon: Icon, shape }) => {
                const selected = mode === value;
                return (
                    <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onChange(value)}
                        className={`flex-1 min-h-[56px] inline-flex items-center justify-center gap-2 px-4 border-2 text-xl font-bold ${color.border} ${shape} ${
                            selected ? color.selected : `bg-white text-gray-800 ${color.hover}`
                        }`}
                    >
                        <Icon aria-hidden="true" />
                        {value}
                    </button>
                );
            })}
        </div>
    );
};

export default AccessModeToggle;
