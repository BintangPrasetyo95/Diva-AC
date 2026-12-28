import { router } from '@inertiajs/react';
import { useEffect, useEffectEvent } from 'react';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { useLanguage } from '@/hooks/use-language';
import { setHistoryGuard } from '@/lib/leave-guard';

declare global {
    interface Window {
        /** The Navigation API; TypeScript does not know it yet. */
        navigation?: { currentEntry: { index: number } | null };
    }
}

/**
 * Asks before leaving a page with unsaved changes: links, logging out, back and
 * forward, and closing the tab (there the browser asks in its own words).
 */
export function useLeaveGuard(isDirty: boolean) {
    const { t } = useLanguage();

    const ask = useEffectEvent((leave: () => void) =>
        confirmAction({
            title: t('ui_leave_title'),
            description: t('ui_unsaved_desc'),
            confirmLabel: t('ui_leave'),
            cancelLabel: t('ui_unsaved_keep'),
            run: (finish) => {
                finish();
                leave();
            },
        }),
    );

    useEffect(() => {
        if (!isDirty) {
            return;
        }

        let isLeaving = false;
        // Older browsers do not have this; there, back and forward do not ask.
        const position = window.navigation?.currentEntry?.index;

        const stopVisits = router.on('before', ({ detail: { visit } }) => {
            const isLogout = visit.url.pathname.endsWith('/logout');

            // Saves of the page itself, and loads that keep the page open.
            if (
                isLeaving ||
                visit.prefetch ||
                visit.async ||
                (visit.method !== 'get' && !isLogout)
            ) {
                return;
            }

            ask(() => {
                isLeaving = true;
                router.visit(visit.url, {
                    method: visit.method,
                    // Did not work, for example without a connection.
                    onFinish: () => {
                        isLeaving = false;
                    },
                });
            });

            return false;
        });

        // The browser has already gone back when this runs: returns to this page and asks.
        // It moves inside the history and adds nothing, so no page gets lost from it.
        setHistoryGuard((event) => {
            const entry = window.navigation?.currentEntry;

            if (isLeaving || !entry || position === undefined) {
                return;
            }

            event.stopImmediatePropagation(); // Inertia would show the other page
            const steps = entry.index - position; // -1 is back, 1 is forward

            // 0: the return that is started here.
            if (steps !== 0) {
                window.history.go(-steps);
                ask(() => {
                    isLeaving = true;
                    window.history.go(steps);
                });
            }
        });

        const stopClosing = (event: BeforeUnloadEvent) => {
            if (!isLeaving) {
                event.preventDefault();
            }
        };

        window.addEventListener('beforeunload', stopClosing);

        return () => {
            stopVisits();
            setHistoryGuard(null);
            window.removeEventListener('beforeunload', stopClosing);
        };
    }, [isDirty]);
}
