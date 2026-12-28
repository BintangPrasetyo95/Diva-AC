import { usePage } from '@inertiajs/react';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';

const greetingAt = (hour: number) =>
    hour < 11
        ? 'dash_morning'
        : hour < 15
          ? 'dash_noon'
          : hour < 18
            ? 'dash_afternoon'
            : 'dash_evening';

/** Greeting, date and whether the workshop is open, in the banner of the dashboard. */
export function Greeting() {
    const { t, language } = useLanguage();
    const { auth, isStoreOpen } = usePage().props;
    const now = new Date();

    return (
        <span className="flex flex-col items-start gap-2">
            <span>
                <span className="block text-lg font-semibold text-white">
                    {fill(t(greetingAt(now.getHours())), {
                        name: auth.user.name,
                    })}
                </span>
                {new Intl.DateTimeFormat(
                    language === 'id' ? 'id-ID' : 'en-GB',
                    { dateStyle: 'full' },
                ).format(now)}
            </span>
            <StatusBadge tone={isStoreOpen ? 'success' : 'neutral'}>
                {t(isStoreOpen ? 'store_open' : 'store_closed')}
            </StatusBadge>
        </span>
    );
}

/** The car of the landing page as a picture: the admin pages load no 3D. */
export function BannerCar() {
    return (
        <img
            src="/img/car-wide-dark.webp"
            alt=""
            className="pointer-events-none absolute top-0 -right-16 h-40 w-72 mask-b-from-50% mask-l-from-40% object-cover opacity-45 @md:opacity-100 @2xl:right-48 @2xl:h-full @2xl:w-md @2xl:mask-r-from-70% @2xl:mask-b-from-100%"
        />
    );
}
