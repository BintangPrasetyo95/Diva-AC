import { AlertCircle } from 'lucide-react';
import React, { useId } from 'react';
import { useLanguage } from '@/hooks/use-language';
import { translateError } from '@/lib/form-error';
import { cn } from '@/lib/utils';

/** Look of every admin field: 48px high, 16px text, visible border and focus. */
export const controlClassName =
    'h-12 w-full rounded-xl border border-control bg-panel px-4 py-2 text-base text-ink shadow-none outline-none placeholder:text-ink-soft focus-visible:border-ink focus-visible:ring-2 focus-visible:ring-ink disabled:opacity-60 aria-invalid:border-2 aria-invalid:border-danger md:text-base dark:border-control dark:text-ink dark:scheme-dark dark:placeholder:text-ink-soft dark:aria-invalid:border-danger aria-invalid:ring-ink dark:aria-invalid:ring-ink [&:is(textarea)]:h-auto [&:is(textarea)]:min-h-24 [&:is(select)]:pr-2 [&:is(select)]:pl-3';

export interface FieldControl {
    id: string;
    className: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
    'aria-required': boolean | undefined;
}

interface FieldProps {
    label: string;
    /** true: "(wajib)", false: "(opsional)", left out: no mark (search, filters). */
    required?: boolean;
    /** Expected format, shown before saving. */
    hint?: React.ReactNode;
    /** The server's message for this field; translated here. */
    error?: string;
    className?: string;
    /** Spread the props on the control: Input, textarea, select or SearchableSelect. */
    children: (control: FieldControl) => React.ReactNode;
}

/**
 * Label, hint, error and control, linked for screen readers. The error is above
 * the control, where an open option list or the phone keyboard does not cover it.
 */
export function Field({
    label,
    required,
    hint,
    error,
    className,
    children,
}: FieldProps) {
    const id = useId();
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;

    return (
        <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
            <label htmlFor={id} className="text-base font-semibold text-ink">
                {label}
                <RequiredMark required={required} />
            </label>
            {hint && (
                <p id={hintId} className="text-sm text-ink-soft">
                    {hint}
                </p>
            )}
            {error && <FieldError id={errorId}>{error}</FieldError>}
            {/* Keeps controls level when only one field of a row has a hint or error. */}
            <div className="mt-auto">
                {children({
                    id,
                    className: controlClassName,
                    'aria-invalid': Boolean(error),
                    'aria-describedby':
                        [hint && hintId, error && errorId]
                            .filter(Boolean)
                            .join(' ') || undefined,
                    'aria-required': required || undefined,
                })}
            </div>
        </div>
    );
}

/** "(wajib)" or "(opsional)" behind a label. */
export function RequiredMark({ required }: { required?: boolean }) {
    const { t } = useLanguage();

    return required === undefined ? null : (
        <span className="font-normal text-ink-soft">
            {' '}
            ({t(required ? 'ui_required' : 'ui_optional')})
        </span>
    );
}

/** Message of the server about one field, translated here. */
export function FieldError({
    id,
    children,
}: {
    id?: string;
    children: string;
}) {
    const { t } = useLanguage();

    return (
        <p
            id={id}
            className="flex items-start gap-1.5 text-base font-medium text-danger"
        >
            <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
            />
            <span className="min-w-0 wrap-anywhere">
                {translateError(children, t)}
            </span>
        </p>
    );
}
