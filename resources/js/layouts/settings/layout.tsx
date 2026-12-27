import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import { ListPage } from '@/components/admin/ui/ListPage';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useLanguage } from '@/hooks/use-language';

const PAGES = [
    ['set_profile', '/settings/profile'],
    ['set_security', '/settings/security'],
    ['set_look', '/settings/appearance'],
] as const;

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { t } = useLanguage();
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <ListPage title={t('nav_account_settings')} description={t('set_desc')}>
            <nav
                aria-label={t('nav_account_settings')}
                className="flex flex-wrap gap-2"
            >
                {PAGES.map(([title, href]) => (
                    <Link
                        key={href}
                        href={href}
                        aria-current={isCurrentUrl(href) ? 'page' : undefined}
                        className="flex min-h-12 flex-auto items-center justify-center rounded-xl border border-control px-4 font-semibold outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-panel aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-panel sm:flex-none"
                    >
                        {t(title)}
                    </Link>
                ))}
            </nav>
            <div className="flex w-full max-w-2xl flex-col gap-4 sm:gap-6">
                {children}
            </div>
        </ListPage>
    );
}
