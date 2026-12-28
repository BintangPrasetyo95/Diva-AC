import {
    Description,
    Dialog,
    DialogPanel,
    DialogTitle,
} from '@headlessui/react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { SaveFailureMessage } from '@/components/admin/ui/SaveGuard';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving, useSaveFailure } from '@/hooks/use-save-guard';
import { rescueFocus } from '@/lib/save-guard';
import type { SaveFailure } from '@/lib/save-guard';
import { cn } from '@/lib/utils';

/**
 * Headless UI returns the focus to the button that opened the dialog. When that
 * button is gone (a deleted row, a closed menu), move it to the page content, so
 * that keyboard users do not start at the top of the page again.
 */
function useFocusAfterClose(isOpen: boolean) {
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        return () => {
            rescueFocus();
        };
    }, [isOpen]);
}

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    children: React.ReactNode;
    maxWidthClassName?: string; // from 640px up; phones use the full screen
    /** Asks before closing, so typed data is not lost by accident. */
    isDirty?: boolean;
    /** Makes the dialog a form with Cancel and Save buttons that stay visible. */
    onSubmit?: () => void;
    /** Request running: Save shows a spinner and the dialog cannot be closed. */
    processing?: boolean;
    /** The verb on the Save button, when it is not "Simpan". */
    submitLabel?: string;
    /** Replaces the Cancel and Save buttons. */
    footer?: React.ReactNode;
    /** Stays visible in the bar with the buttons, such as the total of a bill. */
    summary?: React.ReactNode;
}

/** The dialog for admin forms and details. See docs/admin-ux.md. */
export function Modal({
    isOpen,
    onClose,
    title,
    subtitle,
    children,
    maxWidthClassName = 'max-w-md',
    isDirty = false,
    onSubmit,
    processing = false,
    submitLabel,
    footer,
    summary,
}: ModalProps) {
    const { t } = useLanguage();
    const [isAsking, setIsAsking] = useState(false);
    const isSaving = useIsSaving();
    const { failure } = useSaveFailure(isOpen);
    useFocusAfterClose(isOpen);

    // Closed some other way while asking: do not ask again on the next opening.
    if (!isOpen && isAsking) {
        setIsAsking(false);
    }

    const requestClose = () => {
        if (processing) {
            return;
        }

        if (isDirty) {
            setIsAsking(true);
        } else {
            onClose();
        }
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        if (!processing && !isSaving) {
            onSubmit?.();
        }
    };

    const actions =
        footer ??
        (onSubmit && (
            <>
                <Button
                    type="button"
                    variant="quiet"
                    size="touch"
                    disabled={processing}
                    onClick={requestClose}
                >
                    {t('dash_cancel')}
                </Button>
                <Button
                    type="submit"
                    variant="brand"
                    size="touch"
                    disabled={processing || isSaving}
                >
                    {processing && <Loader2 className="animate-spin" />}
                    {processing
                        ? t(submitLabel ? 'ui_working' : 'dash_saving')
                        : (submitLabel ?? t('ui_save'))}
                </Button>
            </>
        ));

    const content = (
        <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
                {children}
            </div>
            {failure && (
                <div className="max-h-[45dvh] shrink-0 overflow-y-auto border-t border-line px-4 pt-3 sm:px-6">
                    <SaveFailureMessage failure={failure} />
                </div>
            )}
            {actions && (
                <div className="flex shrink-0 flex-col gap-x-6 gap-y-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:px-6">
                    {summary && (
                        <div className="min-w-0 sm:mr-auto">{summary}</div>
                    )}
                    <div className="flex gap-3 *:flex-1 sm:shrink-0 sm:*:flex-none">
                        {actions}
                    </div>
                </div>
            )}
        </>
    );
    const contentClassName = 'flex min-h-0 flex-1 flex-col';

    return (
        <Dialog
            open={isOpen}
            onClose={requestClose}
            className="fixed inset-0 z-50 text-ink outline-none"
        >
            <div
                aria-hidden="true"
                className="fixed inset-0 animate-in bg-black/70 fade-in-0"
            />
            <div className="fixed inset-0 flex items-center justify-center sm:p-4">
                <DialogPanel
                    className={cn(
                        'flex h-dvh w-full animate-in flex-col bg-panel shadow-2xl fade-in-0 sm:h-auto sm:max-h-full sm:rounded-3xl',
                        maxWidthClassName,
                        'max-sm:max-w-none',
                    )}
                >
                    <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line py-3 pr-2 pl-4 sm:pr-4 sm:pl-6">
                        <div className="min-w-0 py-2">
                            <DialogTitle className="text-xl leading-snug font-bold wrap-anywhere">
                                {title}
                            </DialogTitle>
                            {subtitle && (
                                <Description className="text-base wrap-anywhere text-ink-soft">
                                    {subtitle}
                                </Description>
                            )}
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="touch-icon"
                            disabled={processing}
                            onClick={requestClose}
                            aria-label={t('ui_close')}
                        >
                            <X className="size-6" />
                        </Button>
                    </div>

                    {onSubmit ? (
                        <form
                            noValidate
                            onSubmit={handleSubmit}
                            className={contentClassName}
                        >
                            {content}
                        </form>
                    ) : (
                        <div className={contentClassName}>{content}</div>
                    )}
                </DialogPanel>
            </div>

            {/* Inside this dialog, so that Escape and clicks reach only the question. */}
            <ConfirmDialog
                isOpen={isAsking}
                onClose={() => setIsAsking(false)}
                onConfirm={() => {
                    setIsAsking(false);
                    onClose();
                }}
                title={t('ui_unsaved_title')}
                description={t('ui_unsaved_desc')}
                confirmLabel={t('ui_unsaved_discard')}
                cancelLabel={t('ui_unsaved_keep')}
            />
        </Dialog>
    );
}

export interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    /** Names the action and the item: "Hapus Filter Udara?" */
    title: string;
    /** What happens next, in plain words. */
    description: React.ReactNode;
    /** The action as a verb: "Hapus", never "Ya" or "OK". */
    confirmLabel: string;
    cancelLabel?: string;
    processing?: boolean;
    /** The last try got no answer: says so, and the dialog stays open. */
    failure?: SaveFailure | null;
}

/** Asks before an action that cannot be undone. See docs/admin-ux.md. */
export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmLabel,
    cancelLabel,
    processing = false,
    failure = null,
}: ConfirmDialogProps) {
    const { t } = useLanguage();
    useFocusAfterClose(isOpen);

    return (
        <Dialog
            open={isOpen}
            onClose={() => !processing && onClose()}
            role="alertdialog"
            className="fixed inset-0 z-50 text-ink outline-none"
        >
            <div
                aria-hidden="true"
                className="fixed inset-0 animate-in bg-black/70 fade-in-0"
            />
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <DialogPanel className="flex max-h-full w-full max-w-md animate-in flex-col rounded-3xl bg-panel shadow-2xl fade-in-0">
                    <div className="min-h-0 overflow-y-auto p-6">
                        <div className="flex items-start gap-3">
                            <AlertTriangle
                                aria-hidden="true"
                                className="mt-0.5 size-6 shrink-0 text-danger"
                            />
                            <DialogTitle className="min-w-0 text-xl leading-snug font-bold wrap-anywhere">
                                {title}
                            </DialogTitle>
                        </div>
                        <Description className="mt-3 text-base wrap-anywhere">
                            {description}
                        </Description>
                        {failure && (
                            <div className="mt-4">
                                <SaveFailureMessage failure={failure} />
                            </div>
                        )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-3 px-6 pb-6 sm:flex-row-reverse">
                        <Button
                            type="button"
                            variant="brand"
                            size="touch"
                            disabled={processing}
                            onClick={onConfirm}
                        >
                            {processing && <Loader2 className="animate-spin" />}
                            {processing ? t('ui_working') : confirmLabel}
                        </Button>
                        <Button
                            type="button"
                            variant="quiet"
                            size="touch"
                            disabled={processing}
                            onClick={onClose}
                            data-autofocus
                        >
                            {failure
                                ? t('ui_close')
                                : (cancelLabel ?? t('dash_cancel'))}
                        </Button>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    );
}
