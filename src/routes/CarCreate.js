import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import Unauthorized from "../components/Unauthorized";
import VehicleForm from "../components/features/Vehicle/VehicleForm";
import { useAuth } from "../context/AuthContext";

const CarCreate = () => {
    const auth = useAuth();

    if (auth.user.role !== "S2") {
        return <Unauthorized />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <PageHeader icon="veiculo" title="Cadastro de Veículos" subtitle="Preencha os dados para cadastrar um veículo de militar ou permissionário." />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <VehicleForm />
            </div>
        </div>
    );
};

export default CarCreate;