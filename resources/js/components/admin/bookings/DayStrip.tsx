import type { CSSProperties } from 'react';
import { useLanguage } from '@/hooks/use-language';

export interface StripDay {
    /** Days from today. */
    offset: number;
    /** 2026-12-29 */
    date: string;
    /** Bookings that are not cancelled. */
    count: number;
}

/** A full bar is at least this many bookings, so that a single one does not look busy. */
const FULL = 4;

/** One button per day, with a bar that shows how busy it is. */
export function DayStrip({
    days,
    chosen,
    onChoose,
    describe,
}: {
    days: StripDay[];
    chosen: number;
    onChoose: (offset: number) => void;
    /** The day and its number of bookings in words. */
    describe: (day: StripDay) => string;
}) {
    const { t, language } = useLanguage();
    const max = Math.max(FULL, ...days.map(({ count }) => count));

    /** T00:00 makes it a local date. */
    const written = (date: string, options: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat(
            language === 'id' ? 'id-ID' : 'en-GB',
            options,
        ).format(new Date(`${date}T00:00`));

    return (
        <div
            role="group"
            aria-label={t('bkg_choose_day')}
            className="grid grid-cols-4 gap-2 @xl:grid-cols-7"
        >
            {days.map((day) => (
                <button
                    key={day.date}
                    type="button"
                    aria-pressed={day.offset === chosen}
                    aria-label={describe(day)}
                    onClick={() => onChoose(day.offset)}
                    className="group flex min-w-0 cursor-pointer flex-col items-center gap-0.5 rounded-xl border border-control bg-panel px-2 py-2 leading-tight outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-panel aria-pressed:border-red-600 aria-pressed:bg-red-600 aria-pressed:text-white"
                >
                    <span className="text-lg font-bold">{day.count}</span>
                    {/* Lies down on phones, stands up where there is room. */}
                    <span
                        className="my-1 flex h-2 w-full items-end overflow-hidden rounded bg-soft group-hover:bg-line group-aria-pressed:bg-black/25 @xl:h-16 @xl:w-10"
                        style={
                            {
                                '--level': `${(day.count / max) * 100}%`,
                            } as CSSProperties
                        }
                    >
                        <span className="h-full w-(--level) bg-red-600 group-aria-pressed:bg-white @xl:h-(--level) @xl:w-full" />
                    </span>
                    <span className="text-sm">
                        {day.offset === 0
                            ? t('bkg_today')
                            : written(day.date, { weekday: 'short' })}
                    </span>
                    <span className="font-bold whitespace-nowrap">
                        {written(day.date, { day: 'numeric', month: 'short' })}
                    </span>
                </button>
            ))}
        </div>
    );
}
