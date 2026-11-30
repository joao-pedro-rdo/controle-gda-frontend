import { ICONS } from "../../icons";

const VisitorInfo = ({ icon, label, value }) => {
    const Icon = ICONS[icon];
    return (
        <p className="text-sm text-gray-600 flex items-center gap-2">
            {Icon && <Icon aria-hidden="true" className="text-brand-500 flex-shrink-0" />}
            <span>
                <strong>{label}:</strong> {value || "N/A"}
            </span>
        </p>
    );
};

export default VisitorInfo;
