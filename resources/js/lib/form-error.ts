import { fill } from '@/lib/utils';

/** Laravel's English validation sentences => translation key. Whole sentences only. */
const RULES: [RegExp, string][] = [
    [/^The .+ field is required( (when|unless) .+)?\.$/, 'err_required'],
    [/^The .+ has already been taken\.$/, 'err_taken'],
    [/^The selected .+ is invalid\.$/, 'err_choice'],
    [/^The .+ must be a valid email address\.$/, 'err_email'],
    [/^The .+ must be a valid URL\.$/, 'err_url'],
    [/^The .+ must be an integer\.$/, 'err_integer'],
    [/^The .+ must be a number\.$/, 'err_number'],
    [/^The .+ must be an image\.$/, 'err_image'],
    [
        /^The .+ must not be greater than (?<value>\d+) kilobytes\.$/,
        'err_max_kilobytes',
    ],
    [/^The .+ failed to upload\.$/, 'err_upload'],
    [/^The image could not be stored\./, 'err_image_store'],
    [
        /^The .+ must not be greater than (?<value>\d+) characters\.$/,
        'err_max_chars',
    ],
    [/^The .+ must be at least (?<value>\d+) characters\.$/, 'err_min_chars'],
    [/^The .+ must not be greater than (?<value>\d+(\.\d+)?)\.$/, 'err_max'],
    [/^The .+ must be at least (?<value>\d+(\.\d+)?)\.$/, 'err_min'],
    [/^The .+ confirmation does not match\.$/, 'err_confirmed'],
    [/^The .+ must contain at least one .+\.$/, 'err_password'],
    [
        /^The given password has appeared in a data leak\./,
        'err_password_leaked',
    ],
    [
        /^The .+ must not have more than (?<value>\d+) items\.$/,
        'err_line_count',
    ],
    [/^The same part is listed twice/, 'err_part_two_prices'],
    [
        /^Not enough stock for (?<name>.+): (?<available>-?\d+) available, (?<requested>\d+) requested\.$/,
        'sell_err_short_stock',
    ],
    [
        /^The stock changed to (?<value>-?\d+) while this form was open\.$/,
        'err_stock_changed',
    ],
    [/^The total amount is too large\.$/, 'err_total'],
    [/^The (provided )?password (is|was) incorrect\.$/, 'err_current_password'],
    [
        /^The .+ must only contain letters, numbers, dashes, and underscores\.$/,
        'err_alpha_dash',
    ],
    [
        /^The provided two factor authentication code was invalid\.$/,
        'err_tfa_code',
    ],
    [/^You cannot change your own role\.$/, 'err_own_role'],
    [/^The .+ must (be a valid date|match the format .+)\.$/, 'err_date'],
    [/^The .+ must be a date after or equal to today\.$/, 'err_date_after'],
];

/**
 * The server answers in English and names the database column ("The harga sparepart
 * field is required."). Returns a short sentence in the chosen language, or the
 * message itself when it is not one of the known sentences.
 */
export function translateError(
    message: string,
    t: (key: string) => string,
): string {
    for (const [pattern, key] of RULES) {
        const match = message.match(pattern);

        if (match) {
            return fill(t(key), match.groups ?? {});
        }
    }

    return message;
}
