import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

// Volta à tela anterior do sistema; em link direto, vai para `fallback`.
export const useGoBack = (fallback = "/") => {
    const navigate = useNavigate();
    return useCallback(() => {
        if (window.history.state?.idx > 0) navigate(-1);
        else navigate(fallback);
    }, [navigate, fallback]);
};
