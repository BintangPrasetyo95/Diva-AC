import React, { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/Modal';
import type { ConfirmDialogProps } from '@/components/Modal';
import { useIsSaving, useSaveFailure } from '@/hooks/use-save-guard';

type ConfirmOptions = Pick<
    ConfirmDialogProps,
    'title' | 'description' | 'confirmLabel' | 'cancelLabel'
> & {
    /**
     * The action. The dialog stays busy until `finish` is called:
     * `run: (finish) => router.post(url, {}, { onFinish: finish })`
     * Then it closes, or stays open with a message when the server gave no answer.
     */
    run: (finish: () => void) => void;
};

let showConfirm: ((options: ConfirmOptions) => void) | null = null;

/** Replaces window.confirm: asks first, then runs the action. Works in any handler. */
export function confirmAction(options: ConfirmOptions): void {
    showConfirm?.(options);
}

/** Shows the question of confirmAction(). Rendered once, in the admin layout. */
export function ConfirmHost() {
    const [options, setOptions] = useState<ConfirmOptions | null>(null);
    const [processing, setProcessing] = useState(false);
    const isSaving = useIsSaving();
    const { failure, hasFailed } = useSaveFailure(options !== null);

    const close = () => {
        setOptions(null);
        setProcessing(false);
    };

    useEffect(() => {
        showConfirm = setOptions;
        // The browser's back button leaves the page the question belongs to.
        window.addEventListener('popstate', close);

        return () => {
            showConfirm = null;
            window.removeEventListener('popstate', close);
        };
    }, []);

    return (
        <ConfirmDialog
            isOpen={options !== null}
            onClose={close}
            onConfirm={() => {
                setProcessing(true);
                options?.run(() =>
                    hasFailed() ? setProcessing(false) : close(),
                );
            }}
            title={options?.title ?? ''}
            description={options?.description}
            confirmLabel={options?.confirmLabel ?? ''}
            cancelLabel={options?.cancelLabel}
            processing={processing || isSaving}
            failure={failure}
        />
    );
}
