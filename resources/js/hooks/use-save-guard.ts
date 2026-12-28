import { router } from '@inertiajs/react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
    addDialog,
    isSaving,
    rescueFocus,
    subscribeToSaving,
} from '@/lib/save-guard';
import type { SaveFailure } from '@/lib/save-guard';

/** Whether a save is running. Use it to disable buttons that save without a dialog. */
export const useIsSaving = (): boolean =>
    useSyncExternalStore(subscribeToSaving, isSaving, () => false);

/**
 * For a dialog: why the last save got no answer, or null. `hasFailed` tells the same
 * inside onFinish, before the next render.
 *
 * When the dialog closes after a failure the page data is loaded again: the server may
 * have saved it after all.
 */
export function useSaveFailure(isOpen: boolean) {
    const [failure, setFailure] = useState<SaveFailure | null>(null);
    const failed = useRef(false);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const removeDialog = addDialog((next) => {
            failed.current = next !== null && next !== 'slow';
            setFailure(next);
        });

        return () => {
            removeDialog();
            setFailure(null);

            if (failed.current) {
                failed.current = false;
                router.reload({ onFinish: rescueFocus });
            }
        };
    }, [isOpen]);

    return { failure, hasFailed: () => failed.current };
}
