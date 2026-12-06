export default function ActionButton({
    variant= "",
    content,
    handleClick,
    component: ButtonComponent= "button",
    ...otherProps
}) {
    return <ButtonComponent
        onClick={handleClick}
        className={variant}
        {...otherProps}
    >
        {content}
    </ButtonComponent>;
}