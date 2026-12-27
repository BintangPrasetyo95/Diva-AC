import React from 'react';

const TONES = {
    success:
        'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
    warning:
        'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300',
    danger: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
    info: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
    neutral: 'bg-soft text-ink',
};

/** Status in words. The colour only supports the text, it never replaces it. */
export function StatusBadge({
    tone,
    children,
}: {
    tone: keyof typeof TONES;
    children: React.ReactNode;
}) {
    return (
        <span
            className={`inline-block rounded-lg px-2.5 py-1 text-sm font-semibold ${TONES[tone]}`}
        >
            {children}
        </span>
    );
}
