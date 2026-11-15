
function Button({
    children,
    variant = "primary",
    size = "medium",
    type = "button",
    className = "",
    onClick,
    disabled = false,
    ...props
}) {
    return (
        <button
            type={type}
            className={`btn btn-${variant} btn-${size} ${className}`.trim()}
            onClick={onClick}
            disabled={disabled}
            {...props}
        >
            {children}
        </button>
    );
}

export default Button;
