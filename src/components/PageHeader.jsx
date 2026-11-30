import { ICONS } from "./icons";

// Faixa branca no topo das páginas: título, subtítulo e ações à direita.
const PageHeader = ({ icon, title, subtitle, children }) => {
    const Icon = ICONS[icon];
    return (
        <div className="bg-white shadow print:hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                        {Icon && <Icon aria-hidden="true" className="text-brand-700" />}
                        {title}
                    </h1>
                    {subtitle && <p className="mt-2 text-sm text-gray-600">{subtitle}</p>}
                </div>
                {children && <div className="flex flex-col md:flex-row gap-2">{children}</div>}
            </div>
        </div>
    );
};

export default PageHeader;
