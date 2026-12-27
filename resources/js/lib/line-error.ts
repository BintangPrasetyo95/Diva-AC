/**
 * Translation key for a problem with the part and labour lines of an order or
 * service, or null. The server reports these per line (`items.0.jumlah`), in English.
 */
export function lineErrorKey(
    errors: Record<string, string | undefined>,
    field: 'items' | 'spareparts',
): string | null {
    if (errors[field]?.startsWith('The same part')) {
        return 'err_part_two_prices';
    }

    const hasLineError = Object.keys(errors).some(
        (key) =>
            [field, 'jasas', 'harga_service'].includes(key) ||
            key.startsWith(`${field}.`) ||
            key.startsWith('jasas.'),
    );

    return hasLineError ? 'err_line_limits' : null;
}
