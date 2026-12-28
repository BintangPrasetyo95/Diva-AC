import { MotionGlobalConfig } from 'framer-motion';
import { useSyncExternalStore } from 'react';

export const PERFORMANCE_CHOICES = ['auto', 'normal', 'performance'] as const;

export type PerformanceChoice = (typeof PERFORMANCE_CHOICES)[number];

/** Kept on this device only, like the light or dark look. */
const KEY = 'performance';

const listeners = new Set<() => void>();
let choice: PerformanceChoice = 'auto';
let isLite = false;

const reducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)');

/** Automatic: the device asks for less motion or less data. */
const deviceWantsLess = () =>
    reducedMotion().matches ||
    (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true;

const apply = () => {
    isLite =
        choice === 'performance' || (choice === 'auto' && deviceWantsLess());

    document.documentElement.classList.toggle('lite', isLite); // see app.css
    MotionGlobalConfig.skipAnimations = isLite;
    listeners.forEach((listener) => listener());
};

/** Before the first render, so that the 3D files are not requested first. */
export function initializePerformance(): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        const stored = localStorage.getItem(KEY) as PerformanceChoice;

        choice = PERFORMANCE_CHOICES.includes(stored) ? stored : 'auto';
    } catch {
        // Storage is blocked: stay on automatic.
    }

    apply();
    reducedMotion().addEventListener('change', apply);
}

/** Loads the page again, so that everything on it starts in the new mode. */
const setChoice = (next: PerformanceChoice) => {
    if (next === choice) {
        return;
    }

    choice = next;
    apply(); // also right when someone with unsaved changes stays on the page

    try {
        localStorage.setItem(KEY, next);
    } catch {
        return; // Not stored: a new page would forget the choice.
    }

    window.location.reload();
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => listeners.delete(listener);
};

/** Whether to leave out 3D, moving parts and other decoration. */
export const useIsLite = (): boolean =>
    useSyncExternalStore(
        subscribe,
        () => isLite,
        () => false,
    );

export function usePerformance() {
    const current = useSyncExternalStore(
        subscribe,
        () => choice,
        () => 'auto' as const,
    );

    return { choice: current, setChoice, isLite: useIsLite() };
}
