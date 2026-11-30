import { Badge } from "@chakra-ui/react";
import { ICONS } from "./icons";

// Selo com ícone e texto alinhados. `icon` é uma chave de ICONS.
const StatusBadge = ({ icon, colorScheme, children, ...rest }) => {
    const Icon = ICONS[icon];
    return (
        <Badge colorScheme={colorScheme} display="inline-flex" alignItems="center" gap="4px" {...rest}>
            {Icon && <Icon aria-hidden="true" />}
            {children}
        </Badge>
    );
};

export default StatusBadge;
