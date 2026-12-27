import { useEffect, useEffectEvent } from 'react';

interface Form<T> {
    clearErrors: () => void;
    setDefaults: (values: T) => void;
    setData: (values: T) => void;
}

/**
 * Fills the form of a dialog when it opens, with the values of a record or the empty
 * ones. Also sets the defaults: an untouched form must not ask about unsaved changes.
 *
 * It looks at the id, not at the record: after a failed save the server may send the same
 * record again, and filling the form then would throw away what was typed.
 */
export function useFillForm<T>(
    { clearErrors, setDefaults, setData }: Form<T>,
    isOpen: boolean,
    recordId: number | undefined,
    getValues: () => T,
): void {
    const fillForm = useEffectEvent(() => {
        const values = getValues();

        clearErrors();
        setDefaults(values);
        setData(values);
    });

    useEffect(() => {
        if (isOpen) {
            fillForm();
        }
    }, [isOpen, recordId]);
}
