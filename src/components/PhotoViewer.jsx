import { useEffect, useRef, useState } from "react";
import {
    IconButton,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalOverlay,
} from "@chakra-ui/react";
import { ICONS } from "./icons";
import { CENTER, MAX, STEP, panTo, zoomAt } from "../utils/photoZoom";

// Foto ampliada em pop-up: roda do mouse, pinça, duplo clique ou botões dão
// zoom; arrastar move.
const PhotoViewer = ({ src, alt, isOpen, onClose }) => {
    const [view, setView] = useState(CENTER);
    const [frame, setFrame] = useState(null);
    const pointers = useRef(new Map());

    useEffect(() => {
        if (isOpen) setView(CENTER);
        pointers.current.clear();
    }, [isOpen, src]);

    const size = () => frame.getBoundingClientRect();
    const fromCenter = (event) => {
        const box = size();
        return { x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 };
    };
    const zoom = (factor, point = { x: 0, y: 0 }) => setView((v) => zoomAt(v, factor, point, size()));

    // O React registra "wheel" como passivo e não deixa segurar a rolagem.
    useEffect(() => {
        if (!frame) return undefined;
        const onWheel = (event) => {
            event.preventDefault();
            const box = frame.getBoundingClientRect();
            const point = { x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 };
            setView((v) => zoomAt(v, event.deltaY < 0 ? STEP : 1 / STEP, point, box));
        };
        frame.addEventListener("wheel", onWheel, { passive: false });
        return () => frame.removeEventListener("wheel", onWheel);
    }, [frame]);

    const handleDown = (event) => {
        frame.setPointerCapture?.(event.pointerId);
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    };

    const handleMove = (event) => {
        const before = pointers.current.get(event.pointerId);
        if (!before) return;
        const now = { x: event.clientX, y: event.clientY };
        const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
        pointers.current.set(event.pointerId, now);
        if (other) {
            const distance = (p) => Math.hypot(p.x - other.x, p.y - other.y) || 1;
            zoom(distance(now) / distance(before), fromCenter({ clientX: (now.x + other.x) / 2, clientY: (now.y + other.y) / 2 }));
            return;
        }
        setView((v) => panTo({ ...v, x: v.x + now.x - before.x, y: v.y + now.y - before.y }, size()));
    };

    const handleUp = (event) => pointers.current.delete(event.pointerId);

    const handleDoubleClick = (event) =>
        view.scale > 1 ? setView(CENTER) : zoom(2.5, fromCenter(event));

    const handleKeyDown = (event) => {
        const actions = { "+": () => zoom(STEP), "=": () => zoom(STEP), "-": () => zoom(1 / STEP), 0: () => setView(CENTER) };
        const action = actions[event.key];
        if (!action) return;
        event.preventDefault();
        action();
    };

    const controls = [
        ["Afastar", "afastar", () => zoom(1 / STEP), view.scale <= 1],
        ["Tamanho original", "restaurar", () => setView(CENTER), view.scale === 1],
        ["Aproximar", "aproximar", () => zoom(STEP), view.scale >= MAX],
    ];

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="4xl" isCentered>
            <ModalOverlay bg="blackAlpha.700" />
            <ModalContent mx={3} my={3} onKeyDown={handleKeyDown}>
                <ModalHeader pr={14} fontSize="lg" className="truncate">
                    {alt}
                </ModalHeader>
                <ModalCloseButton aria-label="Fechar" />
                <ModalBody pb={4}>
                    <div
                        ref={setFrame}
                        className={`relative overflow-hidden rounded-lg bg-gray-900 select-none ${view.scale > 1 ? "cursor-move" : "cursor-zoom-in"}`}
                        style={{ height: "70vh", touchAction: "none" }}
                        onPointerDown={handleDown}
                        onPointerMove={handleMove}
                        onPointerUp={handleUp}
                        onPointerCancel={handleUp}
                        onDoubleClick={handleDoubleClick}
                    >
                        <img
                            src={src}
                            alt={alt}
                            draggable={false}
                            className="w-full h-full object-contain"
                            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
                        />
                    </div>
                    <div className="mt-3 flex items-center justify-center gap-3">
                        {controls.map(([label, icon, onClick, disabled]) => {
                            const Icon = ICONS[icon];
                            return (
                                <IconButton
                                    key={icon}
                                    aria-label={label}
                                    title={label}
                                    icon={<Icon aria-hidden="true" />}
                                    variant="outline"
                                    colorScheme="brand"
                                    minW="44px"
                                    minH="44px"
                                    isDisabled={disabled}
                                    onClick={onClick}
                                />
                            );
                        })}
                        <span className="w-14 text-sm text-gray-700" aria-live="polite">
                            {Math.round(view.scale * 100)}%
                        </span>
                    </div>
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default PhotoViewer;
