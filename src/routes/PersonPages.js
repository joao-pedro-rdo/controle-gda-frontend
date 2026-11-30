import { useParams, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import PageHeader from "../components/PageHeader";
import Unauthorized from "../components/Unauthorized";
import PersonForm from "../components/features/Person/PersonForm";
import PersonList from "../components/features/Person/PersonList";
import { PERSON_KINDS } from "../components/features/Person/personKinds";
import { useAuth } from "../context/AuthContext";

const Page = ({ icon, title, subtitle, children }) => {
    const auth = useAuth();
    if (auth.user.role !== "S2") return <Unauthorized />;
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <PageHeader icon={icon} title={title} subtitle={subtitle} />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
        </div>
    );
};

export const PersonFormPage = ({ kind }) => {
    const params = useParams();
    const [query] = useSearchParams();
    // ?id= é o formato antigo do link de permissionário.
    const id = params.id || query.get("id");
    const { one } = PERSON_KINDS[kind];
    return (
        <Page
            icon={kind}
            title={id ? `Editar ${one}` : `Cadastrar ${one}`}
            subtitle="O crachá registra a pessoa; o adesivo de cada veículo registra só o veículo."
        >
            <PersonForm key={`${kind}-${id || "novo"}`} kind={kind} id={id} />
        </Page>
    );
};

export const PersonListPage = ({ kind }) => {
    const { many } = PERSON_KINDS[kind];
    return (
        <Page icon={kind} title={many} subtitle="Consulte, edite, inative ou importe cadastros.">
            <PersonList key={kind} kind={kind} />
        </Page>
    );
};
