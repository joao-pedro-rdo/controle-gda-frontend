import { Button, Menu, MenuButton, MenuItem, MenuList, Icon } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { ICONS } from "../icons";
import { isActive } from "./menu";

// Item de navegação: texto com ícone; o ativo fica sublinhado e negrito.
const itemClass = (active, stacked) =>
    [
        "flex items-center gap-2 text-left text-sm font-semibold text-brand-600 hover:underline focus-visible:underline",
        stacked ? "w-full min-h-[44px] px-2 border-l-4" : "px-3 py-2 border-b-4",
        active ? "border-brand-600" : "border-transparent",
    ].join(" ");

// Lista do menu principal. `stacked`: coluna da gaveta. `onNavigate` fecha a gaveta.
export const NavLinks = ({ items, pathname, stacked, onNavigate }) =>
    items.map((item) => {
        const active = isActive(item, pathname);
        const IconComp = ICONS[item.icon];
        const content = (
            <>
                <Icon as={IconComp} boxSize="14px" aria-hidden="true" />
                {item.label}
            </>
        );
        if (item.to) {
            return (
                <Link
                    key={item.label}
                    to={item.to}
                    className={itemClass(active, stacked)}
                    aria-current={active ? "page" : undefined}
                    onClick={onNavigate}
                >
                    {content}
                </Link>
            );
        }
        return (
            <Menu key={item.label} isLazy>
                <MenuButton
                    as="button"
                    type="button"
                    className={itemClass(active, stacked)}
                    // O Chakra põe os filhos num span interno: ele é a linha flex.
                    sx={{ "> span": { display: "flex", alignItems: "center", gap: "8px", width: "100%" } }}
                >
                    {content}
                    <Icon as={ICONS.chevron} boxSize="12px" ml="auto" aria-hidden="true" />
                </MenuButton>
                <MenuList zIndex={1500}>
                    {item.items.map((sub) => (
                        <MenuItem
                            key={sub.to}
                            as={Link}
                            to={sub.to}
                            minH="44px"
                            onClick={onNavigate}
                            aria-current={sub.to === pathname ? "page" : undefined}
                        >
                            <Icon as={ICONS[sub.icon]} mr={2} boxSize="14px" aria-hidden="true" />
                            {sub.label}
                        </MenuItem>
                    ))}
                </MenuList>
            </Menu>
        );
    });

// Militares/Veículos na OM e o logout. O logout do posto da Guarda ("Entrar
// com usuário") vai para o menu, não para a primeira linha.
export const INSIDE_BUTTONS = [
    ["militares", "militar", "Militares na OM"],
    ["vehicles", "veiculo", "Veículos na OM"],
];

export const HeaderButton = ({ icon, onClick, children, stacked }) => (
    <Button
        variant="outline"
        colorScheme="brand"
        size={stacked ? "md" : "sm"}
        width={stacked ? "100%" : "auto"}
        justifyContent={stacked ? "flex-start" : undefined}
        minH={stacked ? "44px" : undefined}
        onClick={onClick}
        leftIcon={<Icon as={ICONS[icon]} boxSize="14px" aria-hidden="true" />}
    >
        {children}
    </Button>
);
