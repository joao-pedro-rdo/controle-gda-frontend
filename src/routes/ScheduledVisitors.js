import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import { ICONS } from "../components/icons";
import Unauthorized from "../components/Unauthorized";
import { useAuth } from "../context/AuthContext";
import { useScheduledVisitors } from "../hooks/useScheduledVisitors";
import ScheduledVisitorCard from "../components/features/Visitor/ScheduledVisitorCard";

const ScheduledVisitors = () => {
    const auth = useAuth();
    const { scheduledVisitors, loading, error } = useScheduledVisitors();

    if (auth.user.role !== "Guarda" && auth.user.role !== "SFPC" && auth.user.role !== "S2") {
        return <Unauthorized />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <PageHeader
                icon="data"
                title="Agendamentos do Dia"
                subtitle={`Visitantes com entrada agendada para hoje, ${new Date().toLocaleDateString('pt-BR')}.`}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {loading && (
                    <div className="flex flex-col items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
                        <p className="mt-4 text-gray-600">Carregando agendamentos...</p>
                    </div>
                )}

                {error && (
                    <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
                        <p className="text-danger-700 flex items-center gap-2">
                            <ICONS.aviso aria-hidden="true" /> Erro ao carregar dados: {error}
                        </p>
                    </div>
                )}

                {!loading && !error && scheduledVisitors.length === 0 && (
                    <div className="text-center py-12">
                         <ICONS.vazio aria-hidden="true" className="mx-auto h-12 w-12 text-gray-500" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum agendamento para hoje</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Não há visitantes agendados para a data de hoje.
                        </p>
                    </div>
                )}

                {!loading && !error && scheduledVisitors.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {scheduledVisitors.map((visitor) => (
                            <ScheduledVisitorCard key={visitor.id} visitor={visitor} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ScheduledVisitors;
