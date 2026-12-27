import { router } from '@inertiajs/react';
import { addDays, format } from 'date-fns';
import {
    CalendarMinus,
    CalendarPlus,
    Car,
    ChevronLeft,
    ChevronRight,
    CircleCheck,
    CircleX,
    Plus,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { BookingFormModal } from '@/components/admin/bookings/BookingFormModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { RowActions } from '@/components/admin/ui/DataList';
import type { RowAction } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import { Facts } from '@/components/admin/ui/Panel';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving } from '@/hooks/use-save-guard';
import { rescueFocus } from '@/lib/save-guard';
import { fill, formatDate } from '@/lib/utils';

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

    const showFrom = (offset: number) => {
        setStart(offset);
        setChosen(offset);
    };

    const days = Array.from(
        { length: Math.min(7, LAST_DAY - start + 1) },
        (_, index) => {
            const date = dayOf(start + index);

            return {
                offset: start + index,
                date,
                bookings: bookings
                    .filter((booking) => booking.booking_date === date)
                    .sort((a, b) => a.queue_order - b.queue_order),
            };
        },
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
                <div className="grid grid-cols-2 gap-2 max-sm:*:px-3 sm:flex">
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        disabled={start === 0}
                        aria-label={t('bkg_previous')}
                        onClick={() => showFrom(start - 7)}
                    >
                        <ChevronLeft aria-hidden="true" />
                        {t('bkg_previous_short')}
                    </Button>
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        className="max-sm:order-last max-sm:col-span-2"
                        onClick={() => showFrom(0)}
                    >
                        {t('bkg_today')}
                    </Button>
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        disabled={start + 7 > LAST_DAY}
                        aria-label={t('bkg_next')}
                        onClick={() => showFrom(start + 7)}
                    >
                        {t('bkg_next_short')}
                        <ChevronRight aria-hidden="true" />
                    </Button>
                </div>

                <div
                    role="group"
                    aria-label={t('bkg_choose_day')}
                    className="grid grid-cols-4 gap-2 @xl:grid-cols-7 @4xl:hidden"
                >
                    {days.map(({ offset, date, bookings: { length } }) => (
                        <button
                            key={date}
                            type="button"
                            aria-pressed={offset === chosen}
                            aria-label={`${written(date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${countOf(length)}`}
                            onClick={() => setChosen(offset)}
                            className="flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border border-control bg-panel px-1 py-2 leading-tight outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-panel aria-pressed:border-red-600 aria-pressed:bg-red-600 aria-pressed:text-white"
                        >
                            <span className="text-sm">
                                {written(date, { weekday: 'short' })}
                            </span>
                            <span className="font-bold whitespace-nowrap">
                                {written(date, {
                                    day: 'numeric',
                                    month: 'short',
                                })}
                            </span>
                            <span className="flex items-center gap-1 text-sm">
                                <Car aria-hidden="true" className="size-4" />
                                {length}
                            </span>
                        </button>
                    ))}
                </div>

                {days.map(({ offset, date, bookings: ofDay }) => (
                    <section
                        key={date}
                        className={`flex flex-col gap-3 @4xl:flex ${offset === chosen ? '' : 'hidden'}`}
                    >
                        <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-bold">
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
                                {countOf(ofDay.length)}
                            </span>
                        </h2>
                        {ofDay.length > 0 && (
                            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4">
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
                                                [
                                                    t('svc_job'),
                                                    t(
                                                        `service_opt_${booking.service_type}`,
                                                        booking.service_type,
                                                    ),
                                                ],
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

BookingQueue.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'dash_booking_queue', href: '/admin/booking-queue' },
    ],
};
