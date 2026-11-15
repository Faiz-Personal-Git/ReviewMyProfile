
function SectionHeading({
    eyebrow,
    title,
    description,
    align = "center",
    className = ""
}) {
    return (
        <div className={`section-heading section-heading-${align} ${className}`.trim()}>
            {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}

            <h2 className="section-title">{title}</h2>

            {description && (
                <p className="section-subtitle">{description}</p>
            )}
        </div>
    );
}

export default SectionHeading;
