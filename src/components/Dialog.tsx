import { Button } from './Button';

export interface DialogProps {
    title: string;
    text: string;
    label: string;

    confirm: () => void;

    cancel?: () => void;
    cancelLabel?: string;

    disabled?: boolean;
}

export function Dialog({
    title,
    text,
    label,
    confirm,
    cancel,
    cancelLabel = 'Cancel',
    disabled = false,
}: DialogProps) {

    return (
        <div className="overlay">

            <section
                className="dialog"
                role="dialog"
                aria-modal="true"
                aria-label={title}
            >

                <h1>{title}</h1>

                <p>{text}</p>

                <div className="dialog-buttons">

                    <Button
                        variant="primary"
                        disabled={disabled}
                        onClick={confirm}
                    >
                        {label}
                    </Button>

                    {cancel && (
                        <Button
                            variant="secondary"
                            onClick={cancel}
                        >
                            {cancelLabel}
                        </Button>
                    )}

                </div>

            </section>

        </div>
    );
}
