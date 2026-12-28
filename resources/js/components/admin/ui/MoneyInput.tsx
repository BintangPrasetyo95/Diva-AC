import React, { useLayoutEffect, useRef, useState } from 'react';
import { FieldError } from '@/components/admin/ui/Field';
import type { FieldControl } from '@/components/admin/ui/Field';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';
import { editAmount, readAmount, showAmount } from '@/lib/money';
import { cn } from '@/lib/utils';

interface MoneyInputProps extends FieldControl {
    /** The plain number: "125000". Prepare a price of the server with plainAmount(). */
    value: string;
    /** Gets '' while the text is not a clear price, so the server refuses to save it. */
    onChange: (value: string) => void;
}

/** Price in rupiah. Shows "125.000" while typing, and gives the plain number "125000". */
export function MoneyInput({
    value,
    onChange,
    className,
    ...control
}: MoneyInputProps) {
    const { t } = useLanguage();
    const ref = useRef<HTMLInputElement>(null);
    const [draft, setDraft] = useState('');
    const [caret, setCaret] = useState<{ at: number } | null>(null);
    const beforeComposing = useRef('');
    const [wasLeft, setWasLeft] = useState(false);

    // What was typed stays on screen, until the form gets another price.
    const amount = readAmount(draft);
    const shown = (amount ?? '') === value ? draft : showAmount(value);
    const isUnclear = shown === draft && amount === null;
    const showsMessage = isUnclear && (wasLeft || control['aria-invalid']);
    const messageId = `${control.id}-unclear`;

    // New dots move the text, and React puts the cursor at the end.
    useLayoutEffect(() => {
        if (caret && document.activeElement === ref.current) {
            ref.current?.setSelectionRange(caret.at, caret.at);
        }
    }, [caret]);

    const apply = (text: string, at: number) => {
        setDraft(text);
        setCaret({ at });
        setWasLeft(false);
        onChange(readAmount(text) ?? '');
    };

    const handleEdit = (
        previous: string,
        input: HTMLInputElement,
        isForwardDelete = false,
    ) => {
        const { value: next, selectionStart } = input;
        const { text, caret: at } = editAmount(
            previous,
            next,
            selectionStart ?? next.length,
            isForwardDelete,
        );

        apply(text, at);
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { inputType, isComposing } = event.nativeEvent as InputEvent;

        if (isComposing) {
            // Changing the text now would make a phone keyboard type everything twice.
            const { value: next, selectionStart } = event.target;
            apply(next, selectionStart ?? next.length);
        } else {
            handleEdit(
                shown,
                event.target,
                inputType === 'deleteContentForward',
            );
        }
    };

    return (
        <>
            {showsMessage && (
                <div className="mb-1.5">
                    <FieldError id={messageId}>
                        {t('ui_price_unclear')}
                    </FieldError>
                </div>
            )}
            <div className="relative">
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-base text-ink-soft"
                >
                    Rp
                </span>
                <Input
                    {...control}
                    ref={ref}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={shown}
                    onChange={handleChange}
                    onCompositionStart={() => {
                        beforeComposing.current = shown;
                    }}
                    onCompositionEnd={(event) =>
                        handleEdit(beforeComposing.current, event.currentTarget)
                    }
                    onBlur={() => {
                        setWasLeft(true);

                        if (!isUnclear) {
                            setDraft(showAmount(value));
                        }
                    }}
                    aria-invalid={control['aria-invalid'] || showsMessage}
                    aria-describedby={
                        [control['aria-describedby'], showsMessage && messageId]
                            .filter(Boolean)
                            .join(' ') || undefined
                    }
                    className={cn(className, 'pl-11')}
                />
            </div>
        </>
    );
}
