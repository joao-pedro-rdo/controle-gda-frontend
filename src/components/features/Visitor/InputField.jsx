import InputMask from "react-input-mask";
import { ICONS } from "../../icons";

export const FIELD_CLASS =
    "block w-full px-3 py-2 min-h-[44px] text-base md:text-sm text-gray-900 bg-white border border-gray-500 rounded";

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
    ...props
}) => {
    const InputComponent = mask ? InputMask : "input";
    const Icon = icon ? ICONS[icon] : null;

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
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
