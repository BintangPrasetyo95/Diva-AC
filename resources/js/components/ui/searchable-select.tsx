import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { useLanguage } from '@/hooks/use-language';
import { cn } from '@/lib/utils';

export interface Option {
    value: string | number;
    label: string;
}

/** Takes the props of an admin <Field> (id, className, aria-*). */
interface Props extends Pick<
    React.AriaAttributes,
    'aria-invalid' | 'aria-describedby' | 'aria-required' | 'aria-label'
> {
    id?: string;
    options: Option[];
    value: string | number;
    onChange: (value: any) => void;
    placeholder?: string;
    className?: string;
}

export function SearchableSelect({
    options,
    value,
    onChange,
    placeholder,
    className = '',
    'aria-describedby': describedBy,
    ...control
}: Props) {
    const { t } = useLanguage();
    const buttonRef = useRef<HTMLButtonElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // ComboboxInput overwrites this attribute when it is passed as a prop.
    useEffect(() => {
        if (describedBy) {
            inputRef.current?.setAttribute('aria-describedby', describedBy);
        } else {
            inputRef.current?.removeAttribute('aria-describedby');
        }
    }, [describedBy]);
    const [query, setQuery] = useState('');
    const debouncedQuery = useDebounce(query, 300);

    const filteredOptions =
        debouncedQuery === ''
            ? options
            : options.filter((option) =>
                  (option.label || '').toLowerCase().includes(debouncedQuery.toLowerCase())
              );

    const selectedOption = options.find(
        (opt) => String(opt.value) === String(value)
    );

    return (
        <Combobox
            value={selectedOption || null}
            onChange={(opt: Option | null) => {
                onChange(opt ? opt.value : '');
                setQuery('');
            }}
            onClose={() => setQuery('')}
            // Not when a failed save moves the focus here: the list would cover the message.
            immediate={!control['aria-invalid']}
        >
            <div className="relative w-full">
                <div className="relative w-full">
                    <ComboboxInput
                        {...control}
                        ref={inputRef}
                        onClick={(event) => {
                            // After Escape the field still has the focus, and only a new focus opens the list.
                            if (event.currentTarget.getAttribute('aria-expanded') === 'false') {
                                buttonRef.current?.click();
                            }
                        }}
                        className={cn(
                            'w-full rounded-xl border border-[#1b1b18]/20 bg-transparent px-4 py-2 text-[#1b1b18] placeholder:text-[#1b1b18]/30 focus:border-red-600 focus:ring-1 focus:ring-red-600 focus:outline-none dark:border-white/20 dark:text-white dark:placeholder:text-white/30 admin:pr-12',
                            className,
                        )}
                        displayValue={(opt: Option) => opt?.label || ''}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={placeholder ?? t('ui_select_placeholder')}
                    />
                    <ComboboxButton ref={buttonRef} aria-label={t('ui_select_open')} className="absolute inset-y-0 right-0 flex items-center pr-2 admin:w-12 admin:justify-center admin:pr-0">
                        <ChevronDown
                            className="size-4 text-[#1b1b18]/50 dark:text-white/50"
                            aria-hidden="true"
                        />
                    </ComboboxButton>
                </div>

                <ComboboxOptions 
                    portal
                    anchor={{ to: 'bottom start', gap: 4 }}
                    transition
                    className="z-9999 max-h-60 w-(--input-width) overflow-auto rounded-xl border border-[#1b1b18]/10 bg-white py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none data-closed:opacity-0 data-transition:duration-100 data-leave:ease-in dark:border-white/10 dark:bg-[#121212] sm:text-sm admin:text-base"
                >
                    {filteredOptions.length === 0 && query !== '' ? (
                        <div className="relative cursor-default select-none px-4 py-2 text-[#1b1b18]/70 dark:text-white/70">
                            {t('ui_select_empty')}
                        </div>
                    ) : (
                        filteredOptions.map((option) => (
                            <ComboboxOption
                                key={option.value}
                                className={({ focus }) =>
                                    `relative cursor-default select-none py-2 pl-10 pr-4 admin:py-3 ${
                                        focus
                                            ? 'bg-red-600/10 text-red-600 admin:bg-soft admin:text-ink'
                                            : 'text-[#1b1b18] dark:text-white'
                                    }`
                                }
                                value={option}
                            >
                                {({ selected, focus }) => (
                                    <>
                                        <span
                                            className={`block truncate admin:whitespace-normal admin:wrap-anywhere ${
                                                selected
                                                    ? 'font-bold'
                                                    : 'font-normal'
                                            }`}
                                        >
                                            {option.label}
                                        </span>
                                        {selected ? (
                                            <span
                                                className={`absolute inset-y-0 left-0 flex items-center pl-3 ${
                                                    focus
                                                        ? 'text-red-600'
                                                        : 'text-red-600'
                                                }`}
                                            >
                                                <Check
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                        ) : null}
                                    </>
                                )}
                            </ComboboxOption>
                        ))
                    )}
                </ComboboxOptions>

                {/* A field cannot wrap its text, so a long choice is cut off on a phone. */}
                {selectedOption && selectedOption.label.length > 20 && (
                    <p
                        aria-hidden="true"
                        className={cn(
                            'mt-1.5 hidden text-base wrap-anywhere text-ink-soft',
                            selectedOption.label.length > 28 ? 'admin:max-sm:block' : 'admin:max-[374px]:block',
                        )}
                    >
                        {selectedOption.label}
                    </p>
                )}
            </div>
        </Combobox>
    );
}
