import { http, router } from '@inertiajs/react';

/**
 * Watches every save (a request that changes something) of the admin pages:
 * - refuses a second save while one is running, so a double click saves once;
 * - reports a save without an answer to the dialog that started it, which stays open;
 * - offers to stop waiting when the answer takes long.
 *
 * Started by SaveGuard in the admin layout. Dialogs use it through useSaveFailure.
 */
export type SaveFailure =
    | 'slow' // still running: the user may stop waiting
    | 'stopped' // the user did: it may or may not be saved
    | 'connection' // no answer: the same
    | 'interrupted' // the user left the page: the same
    | 'server' // an error page: the same
    | 'session' // logged out: not saved
    | 'forbidden'
    | 'missing'
    | 'too_large'
    | 'busy';

type Show = (failure: SaveFailure | null) => void;
type Visit = Parameters<
    Parameters<typeof router.on<'start'>>[1]
>[0]['detail']['visit'];

/** Long enough for a photo on a slow connection. */
const SLOW_AFTER = 20_000;

let running: { visit: Visit; report: Show; hasFailed: boolean } | null = null;
let isStopping = false;
let slowTimer: ReturnType<typeof setTimeout> | undefined;
let openDialogs: Show[] = [];
const listeners = new Set<() => void>();

const setRunning = (next: typeof running) => {
    clearTimeout(slowTimer);
    running = next;
    listeners.forEach((listener) => listener());
};

/** When the focused button is gone, keyboard users go on in the page content, not at the top. */
export const rescueFocus = () =>
    requestAnimationFrame(() => {
        if (document.activeElement === document.body) {
            document.querySelector('main')?.focus({ preventScroll: true });
        }
    });

export const isSaving = () => running !== null;

export const subscribeToSaving = (listener: () => void) => {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
};

/** Gives up on the running save. The server may still finish it. */
export function stopWaiting() {
    isStopping = true;
    router.cancelAll({ async: false, prefetch: false });
    isStopping = false;
}

/** The last opened dialog gets the failures of the saves that start while it is open. */
export function addDialog(show: Show) {
    openDialogs.push(show);

    return () => {
        openDialogs = openDialogs.filter((dialog) => dialog !== show);
    };
}

const isSave = ({ method, prefetch, url }: Visit) =>
    method !== 'get' && !prefetch && !url.pathname.endsWith('/logout');

const STATUS: Record<number, SaveFailure> = {
    401: 'session',
    403: 'forbidden',
    404: 'missing',
    413: 'too_large',
    419: 'session',
    429: 'busy',
};

/** The answer to a save after the session ended: the login page, as if all went well. */
const isLoginPage = (data: string) =>
    /"component":\s*"auth\\?\/login"/.test(data.slice(0, 200));

export function startSaveGuard(
    /** Saves outside a dialog. null: the message can go. */
    showFailure: Show,
    /** Page loads that failed, and saves the user walked away from. */
    showToast: (failure: SaveFailure) => void,
): () => void {
    const stops = [
        router.on('before', ({ detail: { visit } }) => {
            if (running && isSave(visit)) {
                return false;
            }
        }),
        router.on('start', ({ detail: { visit } }) => {
            if (visit.prefetch) {
                return;
            }

            let report: Show = (failure) => failure && showToast(failure);

            if (isSave(visit)) {
                const dialog = openDialogs.at(-1);

                report = (failure) =>
                    (dialog && openDialogs.includes(dialog)
                        ? dialog
                        : showFailure)(failure);
                report(null);
                setRunning({ visit, report, hasFailed: false });
                slowTimer = setTimeout(() => report('slow'), SLOW_AFTER);
            }

            const fail = (failure: SaveFailure) => {
                if (running?.visit === visit) {
                    running.hasFailed = true;
                }

                report(failure);
            };

            // On the visit itself: the global events do not say which request failed.
            Object.assign(visit, {
                onHttpException: ({ status }: { status: number }) => {
                    fail(STATUS[status] ?? 'server');

                    return false; // no error page on top of the admin page
                },
                onNetworkError: (error: Error & { url?: string }) => {
                    fail('connection');

                    // `false` keeps the console free of an error that is on screen.
                    // Errors of the page itself also come here. They have no url.
                    return error.url ? false : undefined;
                },
            });
        }),
        router.on('finish', ({ detail: { visit } }) => {
            if (running?.visit !== visit) {
                return;
            }

            const { hasFailed, report } = running;

            if (isStopping) {
                report('stopped');
            } else if (!hasFailed) {
                report(null); // no more waiting: "slow" can go

                if (visit.cancelled || visit.interrupted) {
                    // Another page was opened first. The server may still have saved it.
                    showToast('interrupted');
                }
            }

            setRunning(null);
        }),
        http.onResponse((response) =>
            running && isLoginPage(response.data)
                ? { status: 419, headers: {}, data: '' }
                : response,
        ),
    ];

    return () => {
        stops.forEach((stop) => stop());
        // A save can end on a page without the admin layout, such as after deleting the account.
        setRunning(null);
    };
}
