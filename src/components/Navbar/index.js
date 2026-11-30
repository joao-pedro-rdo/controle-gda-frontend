import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerOverlay,
  IconButton,
  Icon,
  useDisclosure,
  useMediaQuery,
} from "@chakra-ui/react";
import { useAuth } from "../../context/AuthContext";
import { branding } from "../../config/branding";
import { ICONS } from "../icons";
import InsidePopup from "./InsidePopup";
import { navMenu } from "./menu";
import { HeaderButton, INSIDE_BUTTONS, NavLinks } from "./navButtons";

const Navbar = () => {
  const auth = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [insideKind, setInsideKind] = useState(null);
  const [isMobile] = useMediaQuery("(max-width: 800px)");
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Se a janela crescer com a gaveta aberta, ela fecha.
  useEffect(() => {
    if (!isMobile) onClose();
  }, [isMobile, onClose]);

  const { user } = auth;
  const handleLogout = () => {
    auth.logout(() => navigate("/login", { replace: true }));
  };

  const items = navMenu(user);
  // No posto da Guarda o logout fica no menu; nos demais, na primeira linha.
  const logout = user.station
    ? { label: "Entrar com usuário", icon: "entrarUsuario" }
    : { label: "Sair", icon: "logout" };

  // Na gaveta, escolher um link ou ação fecha a gaveta antes de agir.
  const openInside = (kind) => {
    onClose();
    setInsideKind(kind);
  };

  const insideButtons = (stacked) =>
    INSIDE_BUTTONS.map(([kind, icon, label]) => (
      <HeaderButton key={kind} icon={icon} stacked={stacked} onClick={() => openInside(kind)}>
        {label}
      </HeaderButton>
    ));

  const logoutButton = (stacked) => (
    <HeaderButton
      icon={logout.icon}
      stacked={stacked}
      onClick={() => {
        if (stacked) onClose();
        handleLogout();
      }}
    >
      {logout.label}
    </HeaderButton>
  );

  return (
    <>
      <header className="bg-white shadow-md print:hidden">
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <Link to="/" className="flex min-w-0 min-h-[44px] md:min-h-0 items-center gap-2 text-brand-600">
            <img
              src={branding.logo}
              alt={`Logo ${branding.title}`}
              className="h-10 w-auto shrink-0"
            />
            <span className="min-w-0 break-words text-base font-bold">{branding.title}</span>
          </Link>

          {isMobile ? (
            <IconButton
              aria-label="Abrir menu"
              variant="outline"
              colorScheme="brand"
              minW="44px"
              minH="44px"
              icon={<Icon as={ICONS.menu} boxSize="18px" aria-hidden="true" />}
              onClick={onOpen}
            />
          ) : (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <span className="text-sm text-gray-700">
                Perfil: <strong>{user.role}</strong>
                {user.station && " (posto da Guarda)"}
              </span>
              {insideButtons(false)}
              {!user.station && logoutButton(false)}
            </div>
          )}
        </div>

        {!isMobile && (
          <nav
            aria-label="Menu principal"
            className="flex flex-wrap items-center gap-1 border-t border-gray-300 px-2"
          >
            <NavLinks items={items} pathname={pathname} />
            {user.station && <div className="py-1">{logoutButton(false)}</div>}
          </nav>
        )}
      </header>

      {isMobile && (
        <Drawer placement="left" onClose={onClose} isOpen={isOpen}>
          <DrawerOverlay />
          <DrawerContent>
            <DrawerCloseButton />
            <DrawerBody>
              <p className="mt-10 mb-3 text-sm text-gray-700">
                Perfil: <strong>{user.role}</strong>
                {user.station && " (posto da Guarda)"}
              </p>
              <nav aria-label="Menu principal" className="flex flex-col gap-2">
                <NavLinks items={items} pathname={pathname} stacked onNavigate={onClose} />
                {insideButtons(true)}
                {logoutButton(true)}
              </nav>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      )}

      <InsidePopup kind={insideKind} onClose={() => setInsideKind(null)} />
    </>
  );
};

export default Navbar;
