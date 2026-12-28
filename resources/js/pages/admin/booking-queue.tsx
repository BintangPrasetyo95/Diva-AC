import { router } from '@inertiajs/react';
import { addDays, format } from 'date-fns';
import {
    CalendarMinus,
    CalendarPlus,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsDownUp,
    ChevronsUpDown,
    CircleCheck,
    CircleX,
    Plus,
} from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { toast } from 'sonner';
import { BookingFormModal } from '@/components/admin/bookings/BookingFormModal';
import { DayStrip } from '@/components/admin/bookings/DayStrip';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { RowActions } from '@/components/admin/ui/DataList';
import type { RowAction } from '@/components/admin/ui/DataList';
import { ListPage, ListTools } from '@/components/admin/ui/ListPage';
import { Facts } from '@/components/admin/ui/Panel';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving } from '@/hooks/use-save-guard';
import { rescueFocus } from '@/lib/save-guard';
import { fill, formatDate, matchesSearch } from '@/lib/utils';

interface Booking {
    id: number;
    customer_name: string;
    customer_phone: string;
    car_model: string;
    booking_date: string;
    booking_time: string;
    service_type: string;
    notes: string | null;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    queue_order: number;
}

const TONES = {
    pending: 'warning',
    confirmed: 'success',
    cancelled: 'neutral',
    completed: 'info',
} as const;

/** The server sends the bookings of today and the next 14 days, nothing else. */
const LAST_DAY = 14;

/** The pressed button can be gone after a save: keyboard users go on at the same booking. */
const keepFocus = ({ id }: Booking) =>
    requestAnimationFrame(() => {
        if (document.activeElement === document.body) {
            document
                .getElementById(`booking-${id}`)
                ?.focus({ preventScroll: true });
        }

        rescueFocus(); // moved to a day that is not on screen
    });

const dayOf = (offset: number) =>
    format(addDays(new Date(), offset), 'yyyy-MM-dd');

export default function BookingQueue({ bookings }: { bookings: Booking[] }) {
    const { t, language } = useLanguage();
    const isSaving = useIsSaving();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    /** Days from today to the first day shown: 0, 7 or 14. */
    const [start, setStart] = useState(0);
    /** Phones show one day at a time. */
    const [chosen, setChosen] = useState(0);

    /** Dates whose bookings are folded away. */
    const [closed, setClosed] = useState<string[]>([]);

    const [search, setSearch] = useState('');
    const [status, setStatusFilter] = useState('All');
    /** Shows the matches of every day instead of the 7 days. */
    const isSearching = search.trim() !== '' || status !== 'All';

    const jobOf = ({ service_type: type }: Booking) =>
        t(`service_opt_${type}`, type);

    const found = bookings.filter(
        (booking) =>
            (status === 'All' || booking.status === status) &&
            matchesSearch(search, [
                booking.customer_name,
                booking.customer_phone,
                booking.car_model,
                jobOf(booking),
                booking.notes,
            ]),
    );

    const showFrom = (offset: number) => {
        setStart(offset);
        setChosen(offset);
    };

    const first = isSearching ? 0 : start;
    const days = Array.from(
        {
            length: isSearching
                ? LAST_DAY + 1
                : Math.min(7, LAST_DAY - start + 1),
        },
        (_, index) => {
            const date = dayOf(first + index);
            const ofDay = found
                .filter((booking) => booking.booking_date === date)
                .sort((a, b) => a.queue_order - b.queue_order);

            return {
                offset: first + index,
                date,
                bookings: ofDay,
                count: ofDay.filter(({ status }) => status !== 'cancelled')
                    .length,
            };
        },
    ).filter((day) => !isSearching || day.bookings.length > 0);

    const datesWithBookings = days
        .filter((day) => day.bookings.length > 0)
        .map(({ date }) => date);
    const isAllClosed = datesWithBookings.every((date) =>
        closed.includes(date),
    );

    const toggleDay = (date: string) =>
        setClosed((dates) =>
            dates.includes(date)
                ? dates.filter((other) => other !== date)
                : [...dates, date],
        );

    /** The first and last day on screen, with the year. */
    const range = new Intl.DateTimeFormat(
        language === 'id' ? 'id-ID' : 'en-GB',
        { day: 'numeric', month: 'long', year: 'numeric' },
    ).formatRange(
        new Date(`${dayOf(start)}T00:00`),
        new Date(`${dayOf(Math.min(start + 6, LAST_DAY))}T00:00`),
    );

    /** Date as text; T00:00 makes it a local date. */
    const written = (date: string, options: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat(
            language === 'id' ? 'id-ID' : 'en-GB',
            options,
        ).format(new Date(`${date}T00:00`));

    const countOf = (count: number) =>
        count === 0
            ? t('bkg_none')
            : fill(t(count === 1 ? 'bkg_count_one' : 'bkg_count'), { count });

    /** Wide screens show every day below each other: go to the chosen one. */
    const choose = (offset: number) => {
        // At once: the page can only scroll far enough when the day is unfolded.
        flushSync(() => {
            setChosen(offset);
            setClosed((dates) =>
                dates.filter((date) => date !== dayOf(offset)),
            );
        });

        const section = document.getElementById(`day-${offset}`);

        if (section?.checkVisibility()) {
            section.scrollIntoView();
        }
    };

    const setStatus = (
        booking: Booking,
        status: 'confirmed' | 'cancelled',
        finish?: () => void,
    ) => {
        const name = booking.customer_name;

        router.patch(
            `/admin/booking-queue/${booking.id}/status`,
            { status },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(fill(t(`bkg_${status}`), { name }));
                },
                onError: () => {
                    toast.error(fill(t('bkg_status_failed'), { name }));
                },
                onFinish: () => {
                    finish?.();
                    keepFocus(booking);
                },
            },
        );
    };

    const cancelBooking = (booking: Booking) =>
        confirmAction({
            title: fill(t('bkg_cancel_title'), { name: booking.customer_name }),
            description: fill(t('bkg_cancel_desc'), {
                date: formatDate(booking.booking_date, language),
                time: booking.booking_time.slice(0, 5),
                phone: booking.customer_phone,
            }),
            confirmLabel: t('bkg_cancel'),
            // "Batal" beside "Batalkan booking" would be confusing.
            cancelLabel: t('sell_cancel_keep'),
            run: (finish) => setStatus(booking, 'cancelled', finish),
        });

    const move = (booking: Booking, offset: number) => {
        const name = booking.customer_name;
        const newDate = dayOf(offset);

        router.patch(
            `/admin/booking-queue/${booking.id}/reschedule`,
            {
                booking_date: newDate,
                queue_order: booking.queue_order,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        fill(
                            t(
                                offset > LAST_DAY
                                    ? 'bkg_moved_far'
                                    : 'bkg_moved',
                            ),
                            { name, date: formatDate(newDate, language) },
                        ),
                    );
                },
                onError: () => {
                    toast.error(fill(t('booking_err_reschedule'), { name }));
                },
                onFinish: () => keepFocus(booking),
            },
        );
    };

    const actionsOf = (booking: Booking, offset: number): RowAction[] => [
        ...(booking.status === 'pending'
            ? [
                  {
                      label: t('bkg_confirm'),
                      icon: CircleCheck,
                      primary: true,
                      disabled: isSaving,
                      onSelect: () => setStatus(booking, 'confirmed'),
                  },
              ]
            : []),
        {
            label: t('bkg_later'),
            icon: CalendarPlus,
            disabled: isSaving,
            onSelect: () => move(booking, offset + 1),
        },
        // The server refuses a date before today.
        ...(offset > 0
            ? [
                  {
                      label: t('bkg_earlier'),
                      icon: CalendarMinus,
                      disabled: isSaving,
                      onSelect: () => move(booking, offset - 1),
                  },
              ]
            : []),
        ...(booking.status !== 'cancelled'
            ? [
                  {
                      label: t('bkg_cancel'),
                      icon: CircleX,
                      destructive: true,
                      disabled: isSaving,
                      onSelect: () => cancelBooking(booking),
                  },
              ]
            : []),
    ];

    return (
        <>
            <ListPage
                title={t('dash_booking_queue')}
                description={t('bkg_desc')}
                action={{
                    label: t('dash_create_booking'),
                    icon: Plus,
                    onClick: () => setIsCreateOpen(true),
                }}
            >
                <ListTools
                    search={search}
                    onSearch={setSearch}
                    searchLabel={t('bkg_search')}
                    filter={{
                        value: status,
                        onChange: setStatusFilter,
                        options: [
                            ['All', t('dash_filter_all')],
                            ...(Object.keys(TONES) as Booking['status'][]).map(
                                (option): [string, string] => [
                                    option,
                                    t(`bkg_status_${option}`),
                                ],
                            ),
                        ],
                    }}
                    onReset={() => {
                        setSearch('');
                        setStatusFilter('All');
                    }}
                />

                {isSearching && (
                    <p aria-live="polite" className="text-lg font-bold">
                        {found.length === 0
                            ? t('bkg_not_found')
                            : fill(t('bkg_found'), { count: found.length })}
                    </p>
                )}

                {!isSearching && (
                    <>
                        <div className="flex flex-col gap-4 @4xl:flex-row @4xl:items-center @4xl:justify-between">
                            <div aria-live="polite">
                                <h2 className="text-xl font-bold">{range}</h2>
                                <p className="text-ink-soft">
                                    {t(`bkg_range_${start}`)}
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-2 max-sm:*:px-3 sm:flex">
                                <Button
                                    type="button"
                                    variant="quiet"
                                    size="touch"
                                    disabled={start === 0}
                                    onClick={() => showFrom(start - 7)}
                                >
                                    <ChevronLeft aria-hidden="true" />
                                    {t('bkg_previous')}
                                </Button>
                                <Button
                                    type="button"
                                    variant="quiet"
                                    size="touch"
                                    className="max-sm:order-last max-sm:col-span-2"
                                    onClick={() => showFrom(0)}
                                >
                                    {t('bkg_go_today')}
                                </Button>
                                <Button
                                    type="button"
                                    variant="quiet"
                                    size="touch"
                                    disabled={start + 7 > LAST_DAY}
                                    onClick={() => showFrom(start + 7)}
                                >
                                    {t(
                                        start + 7 === LAST_DAY
                                            ? 'bkg_next_last'
                                            : 'bkg_next',
                                    )}
                                    <ChevronRight aria-hidden="true" />
                                </Button>
                            </div>
                        </div>

                        <DayStrip
                            days={days}
                            chosen={chosen}
                            onChoose={choose}
                            describe={({ date, count }) =>
                                `${written(date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${countOf(count)}`
                            }
                        />
                    </>
                )}

                {datesWithBookings.length > 0 && (
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        className="hidden self-end @4xl:inline-flex"
                        onClick={() =>
                            setClosed(isAllClosed ? [] : datesWithBookings)
                        }
                    >
                        {isAllClosed ? (
                            <ChevronsUpDown aria-hidden="true" />
                        ) : (
                            <ChevronsDownUp aria-hidden="true" />
                        )}
                        {t(isAllClosed ? 'bkg_open_all' : 'bkg_close_all')}
                    </Button>
                )}

                {days.map(({ offset, date, bookings: ofDay, count }) => (
                    <section
                        key={date}
                        id={`day-${offset}`}
                        className={`flex scroll-mt-4 flex-col gap-3 border-t-2 border-line pt-3 @4xl:flex ${isSearching || offset === chosen ? '' : 'hidden'}`}
                    >
                        <h2 className="text-lg font-bold">
                            <DayHeading
                                listId={`bookings-${date}`}
                                isOpen={!closed.includes(date)}
                                onToggle={
                                    ofDay.length > 0
                                        ? () => toggleDay(date)
                                        : undefined
                                }
                            >
                                {written(date, {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                                {offset === 0 && (
                                    <StatusBadge tone="danger">
                                        {t('bkg_today')}
                                    </StatusBadge>
                                )}
                                <span className="text-base font-normal text-ink-soft">
                                    {countOf(
                                        isSearching ? ofDay.length : count,
                                    )}
                                    {!isSearching &&
                                        ofDay.length > count &&
                                        `, ${fill(t('bkg_count_cancelled'), { count: ofDay.length - count })}`}
                                </span>
                            </DayHeading>
                        </h2>
                        {ofDay.length > 0 && (
                            <ul
                                id={`bookings-${date}`}
                                hidden={closed.includes(date)}
                                className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4"
                            >
                                {ofDay.map((booking) => (
                                    <li
                                        key={booking.id}
                                        id={`booking-${booking.id}`}
                                        tabIndex={-1}
                                        className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-panel p-4 outline-none focus-visible:ring-2 focus-visible:ring-ink"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-lg font-bold">
                                                {booking.booking_time.slice(
                                                    0,
                                                    5,
                                                )}
                                            </span>
                                            <StatusBadge
                                                tone={TONES[booking.status]}
                                            >
                                                {t(
                                                    `bkg_status_${booking.status}`,
                                                )}
                                            </StatusBadge>
                                        </div>
                                        <h3 className="text-lg leading-snug font-bold wrap-anywhere">
                                            {booking.customer_name}
                                        </h3>
                                        <Facts
                                            items={[
                                                [
                                                    t('dash_col_car'),
                                                    booking.car_model,
                                                ],
                                                [t('svc_job'), jobOf(booking)],
                                                [
                                                    t('bkg_phone'),
                                                    booking.customer_phone,
                                                ],
                                                ...(booking.notes
                                                    ? [
                                                          [
                                                              t('bkg_notes'),
                                                              booking.notes,
                                                          ] as [string, string],
                                                      ]
                                                    : []),
                                            ]}
                                        />
                                        <div className="mt-auto pt-1 *:*:flex-auto *:flex-wrap">
                                            <RowActions
                                                actions={actionsOf(
                                                    booking,
                                                    offset,
                                                )}
                                                rowName={booking.customer_name}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                ))}
            </ListPage>

            <BookingFormModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
            />
        </>
    );
}

/** The heading of a day; a button that folds its bookings away when there are any. */
function DayHeading({
    listId,
    isOpen,
    onToggle,
    children,
}: {
    listId: string;
    isOpen: boolean;
    onToggle?: () => void;
    children: ReactNode;
}) {
    const text = (
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {children}
        </span>
    );

    if (!onToggle) {
        return <span className="flex min-h-12 items-center">{text}</span>;
    }

    return (
        <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={listId}
            onClick={onToggle}
            className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl text-left outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ink"
        >
            {text}
            <ChevronDown
                aria-hidden="true"
                className={`mr-2 size-6 shrink-0 ${isOpen ? 'rotate-180' : ''}`}
            />
        </button>
    );
}

BookingQueue.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'dash_booking_queue', href: '/admin/booking-queue' },
    ],
};
