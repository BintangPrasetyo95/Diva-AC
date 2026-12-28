import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False on the server and while server HTML is being hydrated, true afterwards.
 * For output that depends on the browser, which the server cannot know.
 */
export function useHydrated(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
}
