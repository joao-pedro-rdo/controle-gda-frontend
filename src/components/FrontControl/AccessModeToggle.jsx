import { ICONS } from "../icons";

// Modo do leitor: cada leitura registra entrada ou saída até a Guarda trocar.
const MODES = [
    ["Entrada", ICONS.entrada, "bg-success-600 text-white border-success-700"],
    ["Saída", ICONS.saida, "bg-danger-600 text-white border-danger-700"],
];

const AccessModeToggle = ({ mode, onChange }) => (
    <div className="w-full grid grid-cols-2 gap-3" role="radiogroup" aria-label="Modo do leitor">
        {MODES.map(([value, Icon, active]) => (
            <button
                key={value}
                type="button"
                role="radio"
                aria-checked={mode === value}
                onClick={() => onChange(value)}
                className={`rounded-xl border-4 py-4 md:py-6 text-2xl md:text-4xl font-extrabold uppercase transition-colors inline-flex items-center justify-center gap-3 ${
                    mode === value ? active : "bg-white text-gray-700 border-gray-300 hover:border-gray-500"
                }`}
            >
                <Icon aria-hidden="true" />
                {value}
            </button>
        ))}
    </div>
);

export default AccessModeToggle;
