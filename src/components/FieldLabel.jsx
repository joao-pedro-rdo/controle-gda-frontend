// Rótulo dos campos crus. O asterisco é só visual: a validação continua no envio.
const FieldLabel = ({ htmlFor, requiredMark = false, children }) => (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-gray-800">
        {children}
        {requiredMark && <span aria-hidden="true" className="ml-1 text-danger-600">*</span>}
    </label>
);

export default FieldLabel;
