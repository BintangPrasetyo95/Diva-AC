import React from 'react';

interface PanelProps {
    title: React.ReactNode;
    description?: React.ReactNode;
    /** Beside the heading: a button, a status. */
    aside?: React.ReactNode;
    /** Without the box, for content that has its own, such as a DataList. */
    plain?: boolean;
    /** A picture behind the panel, which becomes a dark banner in both modes. For the dashboard only. */
    banner?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}

/** A part of a page with its own heading. */
export function Panel({
    title,
    description,
    aside,
    plain = false,
    banner,
    className = '',
    children,
}: PanelProps) {
    return (
        <section
            className={`flex min-w-0 flex-col gap-4 ${plain ? '' : 'rounded-3xl border border-line bg-panel p-4 sm:p-6'} ${banner ? 'dark relative isolate overflow-hidden bg-[#080808]! text-ink' : ''} ${className}`}
        >
            {banner}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                    <h2 className="text-xl font-bold wrap-anywhere">{title}</h2>
                    {description && (
                        <p className="text-ink-soft">{description}</p>
                    )}
                </div>
                {aside}
            </div>
            {children}
        </section>
    );
}

/** Labels with their values, below each other. Empty values must be words. */
export function Facts({
    items,
}: {
    items: [label: string, value: React.ReactNode][];
}) {
    return (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
            {items.map(([label, value]) => (
                <React.Fragment key={label}>
                    <dt className="max-w-26 text-ink-soft sm:max-w-44">
                        {label}
                    </dt>
                    <dd className="wrap-anywhere">{value}</dd>
                </React.Fragment>
            ))}
        </dl>
    );
}
