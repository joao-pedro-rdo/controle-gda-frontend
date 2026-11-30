import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import Unauthorized from "../components/Unauthorized";
import VisitorForm from "../components/features/Visitor/VisitorForm";
import UnauthorizedPanel from "../components/features/Visitor/UnauthorizedPanel";
import { useAuth } from "../context/AuthContext";

const Visitors = () => {
    const auth = useAuth();

    if (auth.user.role !== "Guarda") {
        return <Unauthorized />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <PageHeader icon="visitante" title="Registro de Visitantes" subtitle="Preencha os dados para registrar a entrada de um visitante." />

            <div className="flex flex-col md:flex-row md:items-start">
                <UnauthorizedPanel />
                <div className="flex-1 min-w-0">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                        <VisitorForm />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Visitors;
