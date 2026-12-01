import { useEffect, useState } from "react";
import {
    Button,
    FormControl,
    FormLabel,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
} from "@chakra-ui/react";
import { ICONS } from "../icons";

// Registro manual do veículo que está sem o adesivo. O resultado (registrado,
// sem cadastro, bloqueado) aparece na tela, como nas leituras.
const PlatePicker = ({ isOpen, mode, onClose, onSubmit }) => {
    const [value, setValue] = useState("");
    const plate = value.replace(/[\s.-]/g, "").toUpperCase();
    const isExit = mode === "Saída";

    useEffect(() => {
        if (isOpen) setValue("");
    }, [isOpen]);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (plate) onSubmit(plate);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="md">
            <ModalOverlay />
            <ModalContent as="form" onSubmit={handleSubmit}>
                <ModalHeader>Registrar veículo - {mode?.toUpperCase()}</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <FormControl id="placa-manual">
                        <FormLabel>Placa</FormLabel>
                        <Input
                            autoFocus
                            autoComplete="off"
                            maxLength={10}
                            placeholder="ABC1D23 ou ABC1234"
                            textTransform="uppercase"
                            size="lg"
                            value={value}
                            onChange={(event) => setValue(event.target.value)}
                        />
                    </FormControl>
                </ModalBody>
                <ModalFooter gap={3}>
                    <Button variant="outline" colorScheme="brand" minH="44px" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        colorScheme={isExit ? "danger" : "success"}
                        minH="44px"
                        leftIcon={isExit ? <ICONS.saida aria-hidden="true" /> : <ICONS.entrada aria-hidden="true" />}
                        isDisabled={!plate}
                    >
                        OK
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default PlatePicker;
