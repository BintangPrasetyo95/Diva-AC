import React, { useEffect, useRef } from 'react';
import { useLanguage } from '@/hooks/use-language';
import { translateError } from '@/lib/form-error';

interface ErrorSummaryProps {
    /** `errors` of useForm. Inertia sets a new object after every failed save. */
    errors: Partial<Record<string, string>>;
    /** Field name => the label shown on screen. */
    labels: Record<string, string>;
}

/**
 * Put this at the top of a form. After a failed save it lists what to fix and
 * moves the focus to the first field with an error.
 */
export function ErrorSummary({ errors, labels }: ErrorSummaryProps) {
    const { t } = useLanguage();
    const ref = useRef<HTMLDivElement>(null);
    const entries = Object.entries(errors);

    useEffect(() => {
        const box = ref.current;

        if (!box) {
            return;
        }

        const target =
            box
                .closest('form')
                ?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? box;
        target.scrollIntoView({ block: 'center' });
        target.focus({ preventScroll: true });
    }, [errors]);

    if (entries.length === 0) {
        return null;
    }

    return (
        <div
            ref={ref}
            role="alert"
            tabIndex={-1}
            className="rounded-xl border-2 border-danger p-4 text-base text-ink outline-none"
        >
            <p className="font-bold">{t('ui_error_summary')}</p>
            <ul className="mt-1 list-disc pl-5">
                {entries.map(([name, message]) => (
                    <li key={name} className="wrap-anywhere">
                        {labels[name] && `${labels[name]}: `}
                        {translateError(message ?? '', t)}
                    </li>
                ))}
            </ul>
        </div>
    );
}
