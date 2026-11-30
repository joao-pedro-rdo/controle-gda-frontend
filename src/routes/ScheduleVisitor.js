
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import Unauthorized from "../components/Unauthorized";
import ScheduleVisitorForm from "../components/features/Visitor/ScheduleVisitorForm";
import { useAuth } from "../context/AuthContext";
import { Box } from "@chakra-ui/react";

const ScheduleVisitor = () => {
    const auth = useAuth();

    if (auth.user.role !== "S2" && auth.user.role !== "SFPC") {
        return <Unauthorized />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <PageHeader icon="agendamento" title="Agendamento de Visitantes" subtitle="Preencha os dados abaixo para agendar a entrada de um visitante." />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <ScheduleVisitorForm />
            </div>
        </div>
    );
};

export default ScheduleVisitor;
