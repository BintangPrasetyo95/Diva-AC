import React, { useId } from 'react';
import { FieldError, RequiredMark } from '@/components/admin/ui/Field';

interface ChoiceGroupProps<T extends string> {
    label: string;
    /** '' when nothing is chosen yet: never choose for the user. */
    value: T | '';
    onChange: (value: T) => void;
    options: [value: T, label: string][];
    required?: boolean;
    hint?: React.ReactNode;
    error?: string;
    disabled?: boolean;
}

/** Radio buttons for two or three choices that should all be visible. */
export function ChoiceGroup<T extends string>({
    label,
    value,
    onChange,
    options,
    required,
    hint,
    error,
    disabled = false,
}: ChoiceGroupProps<T>) {
    const id = useId();
    const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
        .filter(Boolean)
        .join(' ');

    return (
        // Focusable, because ErrorSummary moves the focus to the first wrong field.
        <fieldset
            role="radiogroup"
            tabIndex={-1}
            aria-required={required || undefined}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy || undefined}
            disabled={disabled}
            className="group flex min-w-0 flex-col gap-1.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4 focus-visible:ring-offset-panel"
        >
            <legend className="mb-1.5 text-base font-semibold text-ink">
                {label}
                <RequiredMark required={required} />
            </legend>
            {hint && (
                <p id={`${id}-hint`} className="text-sm text-ink-soft">
                    {hint}
                </p>
            )}
            {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2">
                {options.map(([option, optionLabel]) => (
                    <label
                        key={option}
                        className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-control bg-panel px-4 py-2 text-base text-ink group-disabled:cursor-default group-aria-invalid:border-danger hover:bg-soft has-checked:border-2 has-checked:border-ink has-checked:font-semibold has-focus-visible:ring-2 has-focus-visible:ring-ink has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-panel"
                    >
                        <input
                            type="radio"
                            name={id}
                            value={option}
                            checked={value === option}
                            onChange={() => onChange(option)}
                            className="size-5 shrink-0 accent-red-600 outline-none"
                        />
                        <span className="min-w-0 wrap-anywhere">
                            {optionLabel}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
