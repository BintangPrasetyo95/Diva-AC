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

export function formatRupiah(amount: number | string): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(amount));
}
