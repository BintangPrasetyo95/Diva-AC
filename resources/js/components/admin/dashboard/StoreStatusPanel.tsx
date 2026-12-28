import { router } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Panel } from '@/components/admin/ui/Panel';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving } from '@/hooks/use-save-guard';
import { rescueFocus } from '@/lib/save-guard';
import { fill } from '@/lib/utils';

/** Times are "08:00", in the time zone of the workshop. */
export interface StoreStatus {
    is_open: boolean;
    /** Changed by an admin, until midnight. */
    is_manual: boolean;
    /** The time on the server. */
    time: string;
    /** The normal hours of today, null when closed all day. */
    hours: { open: string; close: string } | null;
    /** The next opening by the normal hours. */
    next: { in_days: number; day: string; time: string } | null;
}

const minutesOf = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);

    return hours * 60 + minutes;
};

/** Minutes since midnight at the workshop; goes on while the page stays open. */
function useWorkshopMinutes(time: string) {
    const [minutes, setMinutes] = useState(() => minutesOf(time));

    useEffect(() => {
        const start = Date.now();
        const timer = setInterval(
            () =>
                setMinutes(
                    minutesOf(time) + Math.floor((Date.now() - start) / 60000),
                ),
            20000,
        );

        return () => clearInterval(timer);
    }, [time]);

    return minutes;
}

/** Open or closed, why, and until when. */
export function StoreStatusPanel({ status }: { status: StoreStatus }) {
    const { t } = useLanguage();
    const isSaving = useIsSaving();
    const { is_open: isOpen, is_manual: isManual, hours, next } = status;
    const minutes = useWorkshopMinutes(status.time);
    const opensToday = next?.in_days === 0;

    // Asks the server once when the workshop opens or closes, and at midnight. Not
    // every few minutes: that would keep a forgotten login alive.
    const isOutdated =
        minutes >= 24 * 60 ||
        (!isManual &&
            (isOpen
                ? hours !== null && minutes > minutesOf(hours.close)
                : opensToday && minutes >= minutesOf(next.time)));

    useEffect(() => {
        if (isOutdated) {
            router.reload({ only: ['storeStatus', 'isStoreOpen'] });
        }
    }, [isOutdated]);

    const messages = (done: string) => ({
        preserveScroll: true,
        onSuccess: () => {
            toast.success(t(done), { id: 'store-status' }); // replaces the message of the last change
        },
        onError: () => {
            toast.error(t('store_failed'), { id: 'store-status' });
        },
        onFinish: () => {
            rescueFocus(); // the button back to the normal hours disappears
        },
    });

    const toggle = () =>
        router.post(
            '/admin/store-status',
            { is_open: !isOpen },
            messages(isOpen ? 'store_closed_done' : 'store_opened'),
        );

    const reset = () =>
        router.delete('/admin/store-status', messages('store_reset_done'));

    const headline = () => {
        if (isManual) {
            return t('store_manual');
        }

        if (isOpen && hours) {
            return fill(t('store_closes_at'), { time: hours.close });
        }

        if (!next) {
            return t('store_no_hours');
        }

        return fill(
            t(
                opensToday
                    ? 'store_opens_today'
                    : next.in_days === 1
                      ? 'store_opens_tomorrow'
                      : 'store_opens_day',
            ),
            { day: t(`day_${next.day}`), time: next.time },
        );
    };

    const explanation = () => {
        if (!isManual) {
            return next && t('store_follows_hours');
        }

        return hours
            ? fill(t('store_usual_hours'), hours)
            : t('store_usual_closed');
    };

    return (
        <Panel
            title={t('dash_store')}
            banner={<StatusCar isOpen={isOpen} />}
            aside={
                <StatusBadge tone={isOpen ? 'success' : 'neutral'}>
                    {t(isOpen ? 'store_open' : 'store_closed')}
                </StatusBadge>
            }
        >
            <div>
                <p className="text-lg font-bold">{headline()}</p>
                <p className="text-ink-soft">{explanation()}</p>
            </div>
            {hours && !isManual && (isOpen || opensToday) && (
                <DayBar hours={hours} minutes={minutes} />
            )}
            <div className="flex flex-wrap gap-2 max-sm:*:flex-auto">
                <Button
                    type="button"
                    variant="quiet"
                    size="touch"
                    disabled={isSaving}
                    onClick={toggle}
                >
                    {isSaving && <Loader2 className="animate-spin" />}
                    {t(isOpen ? 'store_set_closed' : 'store_set_open')}
                </Button>
                {isManual && (
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        disabled={isSaving}
                        onClick={reset}
                    >
                        {t('store_reset')}
                    </Button>
                )}
            </div>
        </Panel>
    );
}

/** The car stands in the light while the workshop is open. The badge says it in words. */
function StatusCar({ isOpen }: { isOpen: boolean }) {
    return (
        <img
            src="/img/car-tall-dark.webp"
            alt=""
            className={`pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-3/5 mask-l-from-20% object-cover object-[50%_45%] ${isOpen ? 'opacity-60' : 'opacity-25 grayscale'}`}
        />
    );
}

/** How far the working day is, between the opening and closing time. */
function DayBar({
    hours,
    minutes,
}: {
    hours: { open: string; close: string };
    minutes: number;
}) {
    const open = minutesOf(hours.open);
    const length = Math.max(minutesOf(hours.close) - open, 1);
    const done = Math.min(Math.max((minutes - open) / length, 0), 1);

    return (
        <div className="flex items-center gap-3 font-semibold">
            <span>{hours.open}</span>
            <span
                aria-hidden="true"
                className="h-3 flex-1 overflow-hidden rounded-full border border-control bg-soft"
            >
                <span
                    className="block h-full bg-green-700 dark:bg-green-600"
                    style={{ width: `${done * 100}%` }}
                />
            </span>
            <span>{hours.close}</span>
        </div>
    );
}
