import { Moon, Sun } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { PerformanceMenu } from '@/components/performance-menu';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import { useLanguage } from '@/hooks/use-language';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

const LANGUAGES = [
    { value: 'id', name: 'Bahasa Indonesia' },
    { value: 'en', name: 'English' },
] as const;

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { language, setLanguage, t } = useLanguage();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const ThemeIcon = isDark ? Sun : Moon;

    return (
        <header className="@container shrink-0 border-b border-line px-3 py-2 text-ink sm:px-6">
            <div className="flex flex-wrap items-center gap-x-2">
                <SidebarTrigger className="-ml-1" />

                {/* On a row of its own where it does not fit beside the buttons. */}
                <div className="min-w-0 @max-2xl:order-last @max-2xl:basis-full">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>

                <div className="ml-auto flex items-center gap-2">
                    <div
                        role="group"
                        aria-label={t('language')}
                        className="flex rounded-xl border border-control"
                    >
                        {LANGUAGES.map(({ value, name }) => (
                            <button
                                key={value}
                                type="button"
                                lang={value}
                                aria-label={name}
                                aria-pressed={language === value}
                                onClick={() => setLanguage(value)}
                                className="size-12 cursor-pointer rounded-[calc(var(--radius-xl)-1px)] text-base font-semibold uppercase outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-panel aria-pressed:bg-red-600 aria-pressed:text-white"
                            >
                                {value}
                            </button>
                        ))}
                    </div>

                    {/* Phones have no room; there it is in the account menu, under Look. */}
                    <PerformanceMenu className="hidden px-3 @lg:inline-flex" />

                    {/* The word is the look that the button switches to. */}
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        className="px-3"
                        aria-label={t(
                            isDark ? 'theme_to_light' : 'theme_to_dark',
                        )}
                        onClick={() =>
                            updateAppearance(isDark ? 'light' : 'dark')
                        }
                    >
                        <ThemeIcon aria-hidden="true" />
                        {t(isDark ? 'theme_light' : 'theme_dark')}
                    </Button>
                </div>
            </div>
        </header>
    );
}
