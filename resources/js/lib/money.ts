/** The largest price has 10 digits before the comma: decimal(12, 2) columns. */
const MAX_DIGITS = 10;

/** Text with our own dots, and at most two decimals behind a comma. */
const GROUPED = /^\d{0,3}(\.\d{3})*(,\d{0,2})?$/;

const digitsOf = (text: string) => text.replace(/\D/g, '');

const group = (digits: string) => digits.replace(/\B(?=(\d{3})+$)/g, '.');

/**
 * A price of the server as plain text. PostgreSQL sends "125000.00", others 125000:
 * both become "125000". Empty stays empty.
 */
export function plainAmount(value: string | number | null | undefined): string {
    return value === null || value === undefined || value === ''
        ? ''
        : String(Number(value));
}

/** "125000" => "125.000", "125000.5" => "125.000,50". */
export function showAmount(plain: string): string {
    const [whole, decimals] = plain.split('.');

    return decimals
        ? `${group(whole)},${decimals.padEnd(2, '0')}`
        : group(whole);
}

/**
 * Reads a price as people write it in Indonesia: a dot between thousands and a comma
 * before the decimals, such as "Rp 125.000", "125000", "125.000,00" or "125.000,-".
 * Returns null for everything else, also for "125,000" and "125.5": a wrong price is
 * worse than a question.
 */
export function readAmount(text: string): string | null {
    if (text.trim() === '') {
        return '';
    }

    const cleaned = text
        .trim()
        .replace(/^(rp|idr)\.?\s*/i, '')
        .replace(/[.,]-*$/, '')
        .replace(/\s+/g, '.');
    const match = cleaned.match(/^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/);

    if (!match) {
        return null;
    }

    const whole = digitsOf(match[1]).replace(/^0+(?=\d)/, '');

    return whole.length > MAX_DIGITS
        ? null
        : plainAmount(`${whole}.${match[2] ?? 0}`);
}

export interface AmountEdit {
    text: string;
    /** Where the cursor goes in the text. */
    caret: number;
}

/**
 * The text of a price field after an edit, with the dots in the right places. Only digits
 * get new dots: a dot or comma that someone typed stays where it is, so `readAmount`
 * reads typed and pasted text the same way.
 */
export function editAmount(
    previous: string,
    next: string,
    caret: number,
    isForwardDelete = false,
): AmountEdit {
    let left = next.slice(0, caret);
    let right = next.slice(caret);

    // What was typed, and what it replaced.
    const end = Math.max(0, previous.length - right.length);
    let start = 0;

    while (
        start < Math.min(left.length, end) &&
        left[start] === previous[start]
    ) {
        start++;
    }

    const inserted = left.slice(start);
    const removed = previous.slice(start, end);

    if (!GROUPED.test(previous) || /\D/.test(inserted)) {
        const amount = inserted.length > 1 ? readAmount(next) : null;

        // Pasted and clear: show it our way.
        return amount === null
            ? { text: next, caret }
            : { text: showAmount(amount), caret: showAmount(amount).length };
    }

    if (removed.includes(',')) {
        // Without the comma the decimals would join the whole number.
        right = '';
    } else if (removed === '.' && !inserted) {
        // Only a dot was deleted: delete the digit next to it.
        if (isForwardDelete) {
            right = right.replace(/\d/, '');
        } else {
            left = left.replace(/\d$/, '');
        }
    }

    const [whole, decimals] = (left + right).split(',');
    // Zeros in front stay while deleting: to turn 1.000.000 into 2.000.000 people delete
    // the 1 and type a 2.
    const digits = inserted
        ? digitsOf(whole).replace(/^0+(?=\d)/, '')
        : digitsOf(whole);
    const text = group(digits) + (decimals === undefined ? '' : `,${decimals}`);

    // Behind the same digit as before, whatever happened to the dots.
    let count =
        left.replace(/\./g, '').length -
        (digitsOf(whole).length - digits.length);
    let position = 0;

    while (count > 0 && position < text.length) {
        if (text[position] !== '.') {
            count--;
        }

        position++;
    }

    return { text, caret: position };
}
