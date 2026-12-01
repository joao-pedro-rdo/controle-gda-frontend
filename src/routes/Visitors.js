import { useState } from "react";
import { Button } from "@chakra-ui/react";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import Unauthorized from "../components/Unauthorized";
import VisitorForm from "../components/features/Visitor/VisitorForm";
import UnauthorizedDialog from "../components/features/Visitor/UnauthorizedDialog";
import { ICONS } from "../components/icons";
import { useAuth } from "../context/AuthContext";
import { useUnauthorizedPeople } from "../hooks/useUnauthorizedPeople";

const VisitorsPage = () => {
    const { people, loading, error, fetchPeople } = useUnauthorizedPeople();
    // null = fechado; texto = aberto já buscando por ele.
    const [search, setSearch] = useState(null);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <PageHeader icon="visitante" title="Registro de Visitantes" subtitle="Preencha os dados para registrar a entrada de um visitante.">
                <Button
                    variant="outline"
                    colorScheme="danger"
                    leftIcon={<ICONS.bloqueado aria-hidden="true" />}
                    onClick={() => setSearch("")}
                >
                    Não autorizados
                    {!loading && !error && (
                        <span className="ml-2 rounded-full bg-danger-500 text-white text-sm px-2">{people.length}</span>
                    )}
                </Button>
            </PageHeader>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <VisitorForm unauthorized={people} unauthorizedError={error} onShowUnauthorized={setSearch} />
            </div>

            <UnauthorizedDialog
                isOpen={search !== null}
                onClose={() => setSearch(null)}
                people={people}
                loading={loading}
                error={error}
                onRetry={fetchPeople}
                initialSearch={search || ""}
            />
        </div>
    );
};

const Visitors = () => {
    const auth = useAuth();
    if (auth.user.role !== "Guarda") return <Unauthorized />;
    return <VisitorsPage />;
};

export default Visitors;
