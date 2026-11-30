import { ICONS } from "../icons";

// Forma de leitura: leitor físico ou câmera. Não altera o modo Entrada/Saída.
const OPTIONS = [
  { camera: false, label: "Leitor físico", icon: ICONS.leitor, shape: "rounded-l-full" },
  { camera: true, label: "Câmera", icon: ICONS.camera, shape: "rounded-r-full" },
];

const ScannerModeToggle = ({ useCameraScanner, onChange }) => (
  <div className="flex w-full max-w-[400px]" role="radiogroup" aria-label="Forma de leitura">
    {OPTIONS.map(({ camera, label, icon: Icon, shape }) => {
      const selected = useCameraScanner === camera;
      return (
        <button
          key={label}
          type="button"
          role="radio"
          aria-checked={selected}
          onClick={(event) => {
            onChange(camera);
            // O foco volta ao leitor: o Enter dele não pode acionar este botão de novo.
            event.currentTarget.blur();
          }}
          className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 border-2 border-brand-500 font-semibold ${shape} ${
            selected ? "bg-brand-500 text-white" : "bg-white text-brand-500 hover:bg-brand-50"
          }`}
        >
          <Icon aria-hidden="true" />
          {label}
        </button>
      );
    })}
  </div>
);

export default ScannerModeToggle;
