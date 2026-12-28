/** Runs when the browser goes back or forward; set while a page must not be left. */
let guard: ((event: PopStateEvent) => void) | null = null;

export const setHistoryGuard = (next: typeof guard) => {
    guard = next;
};

/**
 * Call this before createInertiaApp: listeners of the window run in the order they
 * were added, and the guard can only stop the one of Inertia when it comes first.
 */
export function startHistoryGuard() {
    if (typeof window !== 'undefined') {
        window.addEventListener('popstate', (event) => guard?.(event));
    }
}
