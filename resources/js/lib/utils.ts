import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

/** Puts values in the `{placeholders}` of a translated text. */
export function fill(
    text: string,
    params: Record<string, string | number>,
): string {
    return Object.entries(params).reduce(
        (result, [name, value]) =>
            result.replace(`{${name}}`, () => String(value)),
        text,
    );
}

/** "Budi - 0812...": tells people with the same name apart. '-' is stored for no phone. */
export function contactLabel(
    name: string,
    ...contacts: (string | null | undefined)[]
): string {
    const contact = contacts.find((value) => value && value !== '-');

    return contact ? `${name} - ${contact}` : name;
}

/** "27 Des 2026", with the time when asked; empty when there is no date. */
export function formatDate(
    value: string | null | undefined,
    language: 'id' | 'en',
    withTime = false,
): string {
    if (!value) {
        return '';
    }

    return new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(withTime && { hour: '2-digit', minute: '2-digit' }),
    }).format(new Date(value));
}

export function formatRupiah(amount: number | string): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(amount));
}

/** Search in the browser, like ListQuery::search: every word must be in one of the values. */
export function matchesSearch(
    search: string,
    values: (string | null | undefined)[],
): boolean {
    const text = values.join('\n').toLowerCase();

    return search
        .toLowerCase()
        .split(/\s+/)
        .every((word) => text.includes(word));
}
