import { Dialog, DialogPanel } from '@headlessui/react';
import { router } from '@inertiajs/react';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import React, { useEffect, useEffectEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { rescueFocus, startSaveGuard, stopWaiting } from '@/lib/save-guard';
import type { SaveFailure } from '@/lib/save-guard';
import { login } from '@/routes';

const TITLES: Record<SaveFailure, string> = {
    slow: 'fail_slow_title',
    stopped: 'fail_unsure',
    connection: 'fail_unsure',
    interrupted: 'fail_unsure',
    server: 'fail_unsure',
    session: 'fail_session_title',
    forbidden: 'fail_not_saved',
    missing: 'fail_not_found',
    too_large: 'fail_not_saved',
    busy: 'fail_not_saved',
};

/** The same for a page that did not load. */
const LOAD_TEXTS: Partial<Record<SaveFailure, string>> = {
    connection: 'fail_load',
    forbidden: 'fail_forbidden',
    missing: 'fail_missing',
};

const UNSURE: SaveFailure[] = ['stopped', 'connection', 'server'];

/** Opens in a new tab, so that what was typed stays on the screen. */
function FailureLink({ failure }: { failure: SaveFailure }) {
    const { t } = useLanguage();
    const isLoggedOut = failure === 'session';

    if (!isLoggedOut && !UNSURE.includes(failure)) {
        return null;
    }

    return (
        <a
            href={isLoggedOut ? login().url : window.location.href}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
            {t(isLoggedOut ? 'fail_login' : 'fail_check')}
            <ExternalLink aria-hidden="true" className="size-5 shrink-0" />
        </a>
    );
}

/** Makes sure the message is seen: small screens scroll, and older toasts can cover it. */
const showMessage = (box: HTMLElement | null) => {
    if (box) {
        toast.dismiss();
        box.scrollIntoView({ block: 'nearest' });
        box.focus({ preventScroll: true }); // the button lost it while it was busy
    }
};

/** In a dialog: why the save got no answer and what to do. */
export function SaveFailureMessage({ failure }: { failure: SaveFailure }) {
    const { t } = useLanguage();

    return (
        <div
            key={failure}
            role="alert"
            tabIndex={-1}
            ref={showMessage}
            className="flex gap-3 rounded-xl border-2 border-danger px-4 py-3 text-base text-ink outline-none"
        >
            <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-danger"
            />
            <div className="min-w-0">
                <p className="font-bold">{t(TITLES[failure])}</p>
                <p>{t(`fail_${failure}`)}</p>
                <FailureLink failure={failure} />
                {failure === 'slow' && (
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        className="mt-3"
                        onClick={stopWaiting}
                    >
                        {t('fail_stop')}
                    </Button>
                )}
            </div>
        </div>
    );
}

/**
 * Starts lib/save-guard.ts. Rendered once, in the admin layout. A save outside a dialog
 * gets its message in a small dialog: a toast would cover buttons and disappear unread.
 */
export function SaveGuard() {
    const { t } = useLanguage();
    const [failure, setFailure] = useState<SaveFailure | null>(null);

    const showToast = useEffectEvent((kind: SaveFailure) => {
        const isLeftSave = kind === 'interrupted';

        toast.error(t(isLeftSave ? 'fail_unsure' : 'fail_load_title'), {
            id: isLeftSave ? 'left-save' : 'load-failure',
            description: t(
                isLeftSave
                    ? 'fail_interrupted'
                    : (LOAD_TEXTS[kind] ?? 'fail_load_server'),
            ),
            duration: 10_000,
        });
    });

    useEffect(() => startSaveGuard(setFailure, (kind) => showToast(kind)), []);

    const close = () => {
        setFailure(null);

        // It may be saved after all: show that. Not for the others: after a logout this
        // would open the login page, and what is typed on the page would be gone.
        if (failure && UNSURE.includes(failure)) {
            router.reload({ onFinish: rescueFocus });
        }
    };

    return (
        <Dialog
            open={failure !== null}
            // While waiting there is only one way out: the button that says so.
            onClose={() => failure !== 'slow' && close()}
            role="alertdialog"
            aria-label={failure ? t(TITLES[failure]) : undefined}
            className="fixed inset-0 z-50 text-ink outline-none"
        >
            <div
                aria-hidden="true"
                className="fixed inset-0 animate-in bg-black/70 fade-in-0"
            />
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <DialogPanel className="flex max-h-full w-full max-w-md animate-in flex-col gap-4 overflow-y-auto rounded-3xl bg-panel p-6 shadow-2xl fade-in-0">
                    {failure && <SaveFailureMessage failure={failure} />}
                    {failure !== 'slow' && (
                        <Button
                            type="button"
                            variant="quiet"
                            size="touch"
                            onClick={close}
                        >
                            {t('ui_close')}
                        </Button>
                    )}
                </DialogPanel>
            </div>
        </Dialog>
    );
}
