import { Button, Tooltip } from "@chakra-ui/react";
import { ICONS } from "./icons";

// Ação compacta (linha de tabela, cartão): no desktop só o ícone (com dica);
// no celular e em tela de toque, ícone e texto.
const RowAction = ({ icon, label, colorScheme = "gray", isDisabled, onClick, as, to, ...rest }) => {
    const Icon = ICONS[icon];
    return (
        <Tooltip label={label} hasArrow>
            <Button
                size="sm"
                variant="ghost"
                colorScheme={colorScheme}
                aria-label={label}
                isDisabled={isDisabled}
                onClick={onClick}
                as={as}
                to={to}
                {...rest}
            >
                {Icon && <Icon aria-hidden="true" />}
                <span className="md:hidden [@media(pointer:coarse)]:inline ml-2">{label}</span>
            </Button>
        </Tooltip>
    );
};

export default RowAction;
