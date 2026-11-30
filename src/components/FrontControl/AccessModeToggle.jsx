// Modo do leitor: cada leitura registra entrada ou saída até a Guarda trocar.
const MODES = [
    ["Entrada", "bg-green-600 text-white border-green-700"],
    ["Saída", "bg-red-600 text-white border-red-700"],
];

const AccessModeToggle = ({ mode, onChange }) => (
    <div className="w-full grid grid-cols-2 gap-3" role="radiogroup" aria-label="Modo do leitor">
        {MODES.map(([value, active]) => (
            <button
                key={value}
                type="button"
                role="radio"
                aria-checked={mode === value}
                onClick={() => onChange(value)}
                className={`rounded-xl border-4 py-4 md:py-6 text-2xl md:text-4xl font-extrabold uppercase transition-colors ${
                    mode === value ? active : "bg-white text-gray-400 border-gray-200 hover:border-gray-400"
                }`}
            >
                {value}
            </button>
        ))}
    </div>
);

export default AccessModeToggle;
