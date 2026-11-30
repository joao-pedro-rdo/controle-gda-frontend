import InputMask from "react-input-mask";
import { FIELD_CLASS } from "../../fieldClass";
import { ICONS } from "../../icons";

const InputField = ({
    id,
    name,
    label,
    type = "text",
    placeholder,
    required = false,
    defaultValue,
    mask,
    pattern,
    title,
    minLength,
    maxLength,
    className = "",
    icon,
    requiredMark = false,
    ...props
}) => {
    const InputComponent = mask ? InputMask : "input";
    const Icon = icon ? ICONS[icon] : null;

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">
                {label}
                {requiredMark && <span aria-hidden="true" className="ml-1 text-danger-600">*</span>}
            </label>
            <div className="relative mt-1">
                <InputComponent
                    type={type}
                    id={id}
                    name={name}
                    placeholder={placeholder}
                    required={required}
                    defaultValue={defaultValue}
                    mask={mask}
                    pattern={pattern}
                    title={title}
                    minLength={minLength}
                    maxLength={maxLength}
                    className={`${FIELD_CLASS} ${Icon ? "pl-10" : ""} ${className}`}
                    {...props}
                />
                {Icon && (
                    <Icon
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
                    />
                )}
            </div>
        </div>
    );
};

export default InputField;
