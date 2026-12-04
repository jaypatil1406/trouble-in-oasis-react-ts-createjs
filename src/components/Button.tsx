import type {
    ButtonHTMLAttributes,
    ReactNode,
} from 'react';

export interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {

    children: ReactNode;

    variant?:
        | 'primary'
        | 'secondary'
        | 'blue'
        | 'red'
        | 'arrow';
}

export function Button({
    children,
    variant = 'primary',
    className = '',
    disabled = false,
    type = 'button',
    ...props
}: ButtonProps) {

    const variants = {
        primary: 'action',
        secondary: 'action alt',
        blue: 'round blue',
        red: 'round red',
        arrow: 'arrow',
    };

    const buttonClassName = [
        variants[variant],
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <button
            {...props}
            type={type}
            className={buttonClassName}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
