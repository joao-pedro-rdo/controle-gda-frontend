import { format } from "date-fns";
import { Button } from "@chakra-ui/react";
import VisitorImage from "../VisitorImage";
import { ICONS } from "../icons";
import { BLOCK_MESSAGES, OWNER_LABELS, warningText } from "../../utils/access";

const KIND_LABELS = { militar: "MILITAR", permissionario: "PERMISSIONÁRIO", vehicle: "VEÍCULO" };

function look(item) {
    if (item.status === "blocked") return { box: "bg-danger-600 text-white", title: "NÃO REGISTRADO", icon: ICONS.bloqueado };
    if (item.status === "error") return { box: "bg-danger-600 text-white", title: "NÃO REGISTRADO", icon: ICONS.bloqueado };
    if (item.status === "repeated") return { box: "bg-gray-200 text-gray-800", title: "JÁ REGISTRADO AGORA", icon: ICONS.aviso };
    if (item.undone) return { box: "bg-gray-200 text-gray-800", title: "REGISTRO DESFEITO", icon: ICONS.desfazer };
    return item.mode === "Saída"
        ? { box: "bg-danger-100 text-danger-800", title: "SAÍDA REGISTRADA", icon: ICONS.saida }
        : { box: "bg-success-100 text-success-900", title: "ENTRADA REGISTRADA", icon: ICONS.entrada };
}

// Último resultado do leitor, grande, para a Guarda conferir.
const ScanResult = ({ item, onRegisterOwner, onUndo, canUndoItem }) => {
    const { box, title, icon: TitleIcon } = look(item);
    const WarningIcon = ICONS.aviso;
    const { subject, owner } = item;
    const photo = subject?.imagePath || owner?.imagePath;
    const isExit = item.mode === "Saída";
    const registered = item.status === "registered" && !item.undone;
    // Oferece registrar o dono só quando faz sentido no modo atual.
    const offerOwner =
        registered && owner && owner.id !== null && !item.ownerDone && owner.inside !== null && owner.inside === isExit;

    return (
        <section className={`w-full rounded-xl shadow p-5 md:p-6 ${box}`} aria-live="assertive">
            <p className="text-2xl md:text-4xl font-extrabold text-center inline-flex w-full items-center justify-center gap-3">
                <TitleIcon aria-hidden="true" />
                {title}
            </p>
            {item.status === "blocked" && (
                <p className="text-xl md:text-2xl font-bold text-center mt-2">{BLOCK_MESSAGES[item.reason]}</p>
            )}
            {item.status === "error" && <p className="text-lg md:text-xl text-center mt-2">{item.message}</p>}

            {subject && (
                <div className="flex flex-col sm:flex-row items-center gap-5 mt-4">
                    <VisitorImage
                        key={photo || "sem-foto"}
                        imagePath={photo}
                        alt={`Foto de ${owner?.name || subject.name}`}
                        boxSize="160px"
                        borderRadius="lg"
                    />
                    <div className="text-center sm:text-left min-w-0">
                        <p className="text-xs uppercase tracking-wider opacity-80">{KIND_LABELS[subject.kind]}</p>
                        <p className="text-2xl md:text-3xl font-bold break-words">{subject.name}</p>
                        <p className="text-lg">{subject.detail}</p>
                        {subject.kind === "vehicle" && owner && (
                            <p className="mt-2 text-lg">
                                Dono: <strong>{owner.name}</strong> ({OWNER_LABELS[owner.type]})
                                {owner.inside !== null && ` - está ${owner.inside ? "DENTRO" : "FORA"}`}
                            </p>
                        )}
                        <p className="text-sm opacity-80 mt-1">{format(new Date(item.at), "dd/MM/yyyy HH:mm:ss")}</p>
                    </div>
                </div>
            )}

            {registered &&
                item.warnings?.map((warning) => (
                    <p key={warning.code} className="mt-4 bg-warning-100 text-warning-800 font-semibold rounded-lg p-3 text-center">
                        <WarningIcon aria-hidden="true" className="inline mr-2 align-text-top" />
                        {warningText(warning)}
                    </p>
                ))}

            {registered && (
                <div className="flex flex-wrap justify-center gap-3 mt-5">
                    {offerOwner && (
                        <Button
                            colorScheme={isExit ? "danger" : "success"}
                            leftIcon={isExit ? <ICONS.saida aria-hidden="true" /> : <ICONS.entrada aria-hidden="true" />}
                            onClick={() => onRegisterOwner(item)}
                        >
                            Registrar também {isExit ? "a saída" : "a entrada"} do dono
                        </Button>
                    )}
                    {canUndoItem && (
                        <Button variant="outline" colorScheme="gray" bg="white" leftIcon={<ICONS.desfazer aria-hidden="true" />} onClick={() => onUndo(item)}>
                            Desfazer
                        </Button>
                    )}
                </div>
            )}
        </section>
    );
};

export default ScanResult;
