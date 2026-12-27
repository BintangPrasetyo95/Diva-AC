import React, { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/Modal';
import type { ConfirmDialogProps } from '@/components/Modal';

type ConfirmOptions = Pick<
    ConfirmDialogProps,
    'title' | 'description' | 'confirmLabel' | 'cancelLabel'
> & {
    /**
     * The action. The dialog stays open and busy until `finish` is called:
     * `run: (finish) => router.post(url, {}, { onFinish: finish })`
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
                options?.run(close);
            }}
            title={options?.title ?? ''}
            description={options?.description}
            confirmLabel={options?.confirmLabel ?? ''}
            cancelLabel={options?.cancelLabel}
            processing={processing}
        />
    );
}
