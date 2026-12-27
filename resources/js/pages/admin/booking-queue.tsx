import { Head, router } from '@inertiajs/react';
import { format, addDays, startOfDay } from 'date-fns';
import { id, enUS } from 'date-fns/locale';
import { LazyMotion, domAnimation, m } from 'framer-motion';
import {
    Calendar,
    Clock,
    Car,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    XCircle,
    Wrench,
    Plus,
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { BookingFormModal } from '@/components/admin/bookings/BookingFormModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving } from '@/hooks/use-save-guard';
import AppLayout from '@/layouts/app-layout';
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

interface Props {
    bookings: Booking[];
}

export default function BookingQueue({ bookings }: Props) {
    const { t, language } = useLanguage();
    const [startDate, setStartDate] = useState(startOfDay(new Date()));
    const isSaving = useIsSaving();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const daysToShow = 7;

    const dates = useMemo(() => {
        return Array.from({ length: daysToShow }).map((_, i) =>
            addDays(startDate, i),
        );
    }, [startDate]);

    const bookingsByDate = useMemo(() => {
        const grouped: Record<string, Booking[]> = {};
        dates.forEach((date) => {
            const dateStr = format(date, 'yyyy-MM-dd');
            grouped[dateStr] = bookings
                .filter((b) => b.booking_date === dateStr)
                .sort((a, b) => a.queue_order - b.queue_order);
        });

        return grouped;
    }, [bookings, dates]);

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
                onFinish: finish,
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

    const handleReschedule = (booking: Booking, days: number) => {
        const name = booking.customer_name;
        const newDate = format(
            addDays(new Date(booking.booking_date), days),
            'yyyy-MM-dd',
        );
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
                        fill(t('bkg_moved'), {
                            name,
                            date: formatDate(newDate, language),
                        }),
                    );
                },
                onError: () => {
                    toast.error(fill(t('booking_err_reschedule'), { name }));
                },
            },
        );
    };

    return (
        <LazyMotion features={domAnimation}>
            <Head title={t('dash_booking_queue')} />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex shrink-0 flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-[#1b1b18] uppercase dark:text-white">
                            {t('dash_booking_queue')}
                        </h1>
                        <p className="text-sm text-[#1b1b18]/60 dark:text-white/60">
                            {t('dash_booking_desc') ||
                                'Monitor antrean booking dan atur jadwal pelanggan secara visual.'}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            className="flex h-9 items-center gap-1.5 rounded-xl bg-red-600 px-4 text-[10px] font-black tracking-widest text-white uppercase shadow-lg shadow-red-600/20 hover:bg-red-700"
                            onClick={() => setIsCreateOpen(true)}
                        >
                            <Plus className="size-4" />
                            {t('dash_create_booking')}
                        </Button>
                        <div className="flex items-center gap-1 rounded-2xl bg-[#1b1b18]/5 p-1 dark:bg-white/5">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9 rounded-xl"
                                onClick={() =>
                                    setStartDate(addDays(startDate, -7))
                                }
                            >
                                <ChevronLeft className="size-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                className="h-9 rounded-xl px-4 text-[10px] font-black tracking-widest uppercase"
                                onClick={() =>
                                    setStartDate(startOfDay(new Date()))
                                }
                            >
                                Today
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9 rounded-xl"
                                onClick={() =>
                                    setStartDate(addDays(startDate, 7))
                                }
                            >
                                <ChevronRight className="size-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                <div
                    className="overflow-x-auto pb-4"
                    style={{ height: 'calc(100vh - 200px)' }}
                >
                    <div className="flex h-full min-w-[1200px] items-stretch gap-4">
                        {dates.map((date) => {
                            const dateStr = format(date, 'yyyy-MM-dd');
                            const dayBookings = bookingsByDate[dateStr] || [];
                            const isToday =
                                format(new Date(), 'yyyy-MM-dd') === dateStr;

                            return (
                                <div
                                    key={dateStr}
                                    className={`m-1 flex max-w-[320px] min-w-[280px] flex-1 shrink-0 flex-col overflow-hidden rounded-3xl border border-[#1b1b18]/5 bg-[#1b1b18]/2 p-4 dark:border-white/5 dark:bg-white/2 ${
                                        isToday
                                            ? 'ring-2 ring-red-600 ring-offset-2 ring-offset-white dark:ring-offset-black'
                                            : ''
                                    }`}
                                >
                                    <div className="mb-4 flex items-center justify-between border-b border-[#1b1b18]/5 pb-3 dark:border-white/5">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                                                {format(date, 'EEEE', {
                                                    locale:
                                                        language === 'id'
                                                            ? id
                                                            : enUS,
                                                })}
                                            </span>
                                            <span className="mt-0.5 text-sm font-black text-[#1b1b18] dark:text-white">
                                                {format(date, 'dd MMM yyyy', {
                                                    locale:
                                                        language === 'id'
                                                            ? id
                                                            : enUS,
                                                })}
                                            </span>
                                        </div>
                                        <Badge className="rounded-full border-transparent bg-red-500 px-2 py-0.5 text-[10px] font-black text-white">
                                            {dayBookings.length}
                                        </Badge>
                                    </div>

                                    <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                                        {dayBookings.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-20 text-[#1b1b18]/20 dark:text-white/20">
                                                <Calendar className="size-8" />
                                                <span className="mt-2 text-[10px] font-black tracking-wider uppercase">
                                                    {t('dash_no_bookings') ||
                                                        'No Bookings'}
                                                </span>
                                            </div>
                                        ) : (
                                            dayBookings.map((booking) => (
                                                <m.div
                                                    key={booking.id}
                                                    layoutId={`booking-${booking.id}`}
                                                    className="space-y-4 rounded-2xl border border-[#1b1b18]/5 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-white/5 dark:bg-[#121212]"
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex flex-col gap-0.5">
                                                            <div className="flex items-center gap-2">
                                                                <Clock className="size-3 text-red-600" />
                                                                <span className="text-[11px] font-black tracking-widest text-red-600 uppercase">
                                                                    {booking.booking_time.slice(
                                                                        0,
                                                                        5,
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <h4 className="mt-1 text-sm leading-tight font-black text-[#1b1b18] dark:text-white">
                                                                {
                                                                    booking.customer_name
                                                                }
                                                            </h4>
                                                        </div>
                                                        <Badge
                                                            className={`rounded-full px-2 py-0.5 text-[8px] font-black tracking-widest uppercase ${
                                                                booking.status ===
                                                                'confirmed'
                                                                    ? 'border-green-500/20 bg-green-500/10 text-green-500'
                                                                    : booking.status ===
                                                                        'cancelled'
                                                                      ? 'border-red-500/20 bg-red-500/10 text-red-500'
                                                                      : booking.status ===
                                                                          'completed'
                                                                        ? 'border-blue-500/20 bg-blue-500/10 text-blue-500'
                                                                        : 'border-yellow-500/20 bg-yellow-500/10 text-yellow-500'
                                                            }`}
                                                        >
                                                            {booking.status}
                                                        </Badge>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <div className="flex items-center gap-3 rounded-xl bg-[#1b1b18]/2 p-2 dark:bg-white/2">
                                                            <Car className="size-4 text-[#1b1b18]/40 dark:text-white/40" />
                                                            <div className="flex flex-col">
                                                                <span className="text-[10px] leading-none font-bold text-[#1b1b18]/40 dark:text-white/40">
                                                                    Vehicle
                                                                </span>
                                                                <span className="text-xs font-bold">
                                                                    {
                                                                        booking.car_model
                                                                    }
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3 rounded-xl bg-[#1b1b18]/2 p-2 dark:bg-white/2">
                                                            <Wrench className="size-4 text-[#1b1b18]/40 dark:text-white/40" />
                                                            <div className="flex flex-col">
                                                                <span className="text-[10px] leading-none font-bold text-[#1b1b18]/40 dark:text-white/40">
                                                                    Service
                                                                </span>
                                                                <span className="text-xs font-bold capitalize">
                                                                    {
                                                                        booking.service_type
                                                                    }
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {booking.notes && (
                                                        <p className="line-clamp-2 rounded-lg bg-[#1b1b18]/5 p-2 text-[10px] text-[#1b1b18]/50 italic dark:bg-white/5 dark:text-white/50">
                                                            {booking.notes}
                                                        </p>
                                                    )}

                                                    <div className="flex items-center justify-between border-t border-[#1b1b18]/5 pt-4 dark:border-white/5">
                                                        <div className="flex gap-2">
                                                            {booking.status ===
                                                                'pending' && (
                                                                <button
                                                                    type="button"
                                                                    disabled={
                                                                        isSaving
                                                                    }
                                                                    aria-label={t(
                                                                        'bkg_confirm',
                                                                    )}
                                                                    title={t(
                                                                        'bkg_confirm',
                                                                    )}
                                                                    onClick={() =>
                                                                        setStatus(
                                                                            booking,
                                                                            'confirmed',
                                                                        )
                                                                    }
                                                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10 text-green-500 transition-colors hover:bg-green-500 hover:text-white disabled:opacity-40"
                                                                >
                                                                    <CheckCircle2 className="size-4" />
                                                                </button>
                                                            )}
                                                            {booking.status !==
                                                                'cancelled' && (
                                                                <button
                                                                    type="button"
                                                                    disabled={
                                                                        isSaving
                                                                    }
                                                                    aria-label={t(
                                                                        'bkg_cancel',
                                                                    )}
                                                                    title={t(
                                                                        'bkg_cancel',
                                                                    )}
                                                                    onClick={() =>
                                                                        cancelBooking(
                                                                            booking,
                                                                        )
                                                                    }
                                                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/10 text-red-500 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-40"
                                                                >
                                                                    <XCircle className="size-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    isSaving
                                                                }
                                                                aria-label={t(
                                                                    'bkg_earlier',
                                                                )}
                                                                title={t(
                                                                    'bkg_earlier',
                                                                )}
                                                                onClick={() =>
                                                                    handleReschedule(
                                                                        booking,
                                                                        -1,
                                                                    )
                                                                }
                                                                className="flex h-8 w-8 items-center justify-center rounded-full text-[#1b1b18]/20 hover:bg-[#1b1b18]/5 hover:text-red-600 disabled:opacity-40 dark:text-white/20 dark:hover:bg-white/5"
                                                            >
                                                                <ChevronLeft className="size-4" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    isSaving
                                                                }
                                                                aria-label={t(
                                                                    'bkg_later',
                                                                )}
                                                                title={t(
                                                                    'bkg_later',
                                                                )}
                                                                onClick={() =>
                                                                    handleReschedule(
                                                                        booking,
                                                                        1,
                                                                    )
                                                                }
                                                                className="flex h-8 w-8 items-center justify-center rounded-full text-[#1b1b18]/20 hover:bg-[#1b1b18]/5 hover:text-red-600 disabled:opacity-40 dark:text-white/20 dark:hover:bg-white/5"
                                                            >
                                                                <ChevronRight className="size-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </m.div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <BookingFormModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
            />
        </LazyMotion>
    );
}

BookingQueue.layout = (page: any) => <AppLayout children={page} />;
