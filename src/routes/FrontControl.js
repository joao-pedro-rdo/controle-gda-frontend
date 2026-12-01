import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button, useToast } from "@chakra-ui/react";
import Navbar from "../components/Navbar";
import Unauthorized from "../components/Unauthorized";
import QRCodeInput from "../components/QRCodeInput";
import AccessModeToggle from "../components/FrontControl/AccessModeToggle";
import PersonPicker from "../components/FrontControl/PersonPicker";
import PlatePicker from "../components/FrontControl/PlatePicker";
import RecentScans from "../components/FrontControl/RecentScans";
import ScanResult from "../components/FrontControl/ScanResult";
import ScannerModeToggle from "../components/FrontControl/ScannerModeToggle";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useAccessScanner } from "../hooks/useAccessScanner";
import { canUndo } from "../utils/access";
import { parseQr, parseReaderInput } from "../utils/qr";
import { apiErrorMessage } from "../utils/validation";
import { ICONS } from "../components/icons";

// Elementos em que a Guarda está digitando: não roubar o foco deles.
const TYPING = "input, textarea, select, [role='dialog'], [role='menu'], [contenteditable='true']";

const FrontControl = () => {
  const auth = useAuth();
  const toast = useToast();
  const { mode, setMode, recent, pending, scan, register, undo } = useAccessScanner();
  const [useCamera, setUseCamera] = useState(false);
  const [picker, setPicker] = useState(null);
  const [platePickerOpen, setPlatePickerOpen] = useState(false);
  const [ready, setReady] = useState(true);
  const inputRef = useRef(null);
  const idleRef = useRef(null);
  const scanRef = useRef(scan);
  scanRef.current = scan;

  // Mantém o foco no campo do leitor físico, inclusive depois de clicar num
  // botão; sem isso a leitura seguinte se perde.
  useEffect(() => {
    if (useCamera) return undefined;
    const focusReader = () => {
      const active = document.activeElement;
      if (!inputRef.current || active === inputRef.current) return setReady(true);
      if (active && active !== document.body && active.closest(TYPING)) return setReady(false);
      inputRef.current.focus();
      return setReady(document.activeElement === inputRef.current && document.hasFocus());
    };
    focusReader();
    const timer = setInterval(focusReader, 500);
    const onWindowBlur = () => setReady(false);
    window.addEventListener("focus", focusReader);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", focusReader);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [useCamera]);

  const handleReaderInput = (event) => {
    const input = event.currentTarget;
    // Leitura cortada não pode contaminar a próxima.
    clearTimeout(idleRef.current);
    idleRef.current = setTimeout(() => {
      input.value = "";
    }, 1500);
    // Leitor sem fio informa a bateria com 3 dígitos.
    if (/^\d{3}$/.test(input.value)) {
      toast({ title: `${input.value} de Bateria`, status: "info", duration: 9000, isClosable: true });
      input.value = "";
      return;
    }
    const { done, scan: code } = parseReaderInput(input.value);
    if (!done) return;
    input.value = "";
    scan(code);
  };

  // A câmera guarda a primeira função recebida; o ref garante a atual.
  const handleCamera = useCallback((result) => scanRef.current(parseQr(result)), []);
  const handleCameraError = useCallback(() => {}, []);

  const handleUndo = async (item) => {
    try {
      await undo(item);
    } catch (error) {
      toast({
        title: "Não foi possível desfazer",
        description: apiErrorMessage(error, "Tente novamente."),
        status: "error",
        duration: 6000,
        isClosable: true,
      });
    }
  };

  const canUndoItem = (item) =>
    item.status === "registered" && !item.undone && Boolean(item.record) && canUndo(item.record, auth.user.role);

  if (auth.user.role !== "Guarda") return <Unauthorized />;

  const last = recent[0];

  return (
    <>
      <Navbar />
      <main
        className={`border-t-8 ${mode === "Saída" ? "border-danger-500 bg-danger-50" : "border-success-500 bg-success-50"} min-h-screen`}
      >
        <div className="flex flex-col items-center gap-5 w-full max-w-4xl mx-auto px-4 py-6">
          <AccessModeToggle mode={mode} onChange={setMode} />

          <ScannerModeToggle useCameraScanner={useCamera} onChange={setUseCamera} />

          {useCamera ? (
            <div className="w-full max-w-md mx-auto">
              <QRCodeInput onScan={handleCamera} onError={handleCameraError} showRawData />
            </div>
          ) : (
            <>
              <input
                type="text"
                ref={inputRef}
                aria-label="Leitor físico"
                autoComplete="off"
                className="fixed -top-[9999px]"
                onInput={handleReaderInput}
              />
              <StatusBadge
                icon={ready ? "ok" : "aviso"}
                colorScheme={ready ? "success" : "danger"}
                fontSize="1rem"
                textTransform="none"
                gap="8px"
                className="px-4 py-2"
              >
                {ready ? "Leitor pronto" : "Leitor sem foco: clique na tela"}
              </StatusBadge>
            </>
          )}

          {pending > 0 && <p className="text-lg text-gray-700">Registrando...</p>}

          {last ? (
            <ScanResult
              key={last.uid}
              item={last}
              canUndoItem={canUndoItem(last)}
              onUndo={handleUndo}
              onRegisterOwner={(item) => register({ kind: item.owner.type, id: item.owner.id, medium: "manual" })}
            />
          ) : (
            <p className="text-lg md:text-2xl text-center">Aguardando leitura do QR Code...</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full sm:w-auto">
            <Button
              as={Link}
              to="/visitante"
              colorScheme="brand"
              minH="44px"
              leftIcon={<ICONS.visitante aria-hidden="true" />}
              className="w-full sm:w-44"
            >
              Visitante
            </Button>
            <Button
              variant="outline"
              colorScheme="brand"
              minH="44px"
              leftIcon={<ICONS.militar aria-hidden="true" />}
              className="w-full sm:w-44"
              onClick={() => setPicker("militar")}
            >
              Militar
            </Button>
            <Button
              variant="outline"
              colorScheme="brand"
              minH="44px"
              leftIcon={<ICONS.permissionario aria-hidden="true" />}
              className="w-full sm:w-44"
              onClick={() => setPicker("permissionario")}
            >
              Permissionário
            </Button>
            <Button
              variant="outline"
              colorScheme="brand"
              minH="44px"
              leftIcon={<ICONS.veiculo aria-hidden="true" />}
              className="w-full sm:w-44"
              onClick={() => setPlatePickerOpen(true)}
            >
              Veículo
            </Button>
          </div>

          <RecentScans items={recent} onUndo={handleUndo} canUndoItem={canUndoItem} />
        </div>

        <PersonPicker
          kind={picker}
          mode={mode}
          onClose={() => setPicker(null)}
          onSelect={(person) => {
            register({ kind: picker, id: person.id, medium: "manual" });
            setPicker(null);
          }}
        />

        <PlatePicker
          isOpen={platePickerOpen}
          mode={mode}
          onClose={() => setPlatePickerOpen(false)}
          onSubmit={(plate) => {
            register({ kind: "vehicle", key: plate, medium: "manual" });
            setPlatePickerOpen(false);
          }}
        />
      </main>
    </>
  );
};

export default FrontControl;
