import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType, ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import { LanguageProvider } from '@/hooks/use-language';
import { initializePerformance } from '@/hooks/use-performance';
import AuthLayout from '@/layouts/auth-layout';
import { startHistoryGuard } from '@/lib/leave-guard';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

const pages = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx');

const PUBLIC_PAGES = [
    'welcome',
    'ThreePage',
    'booking',
    'spareparts',
    'services/info',
    'invoice',
    'privacy',
];

const hasAdminLayout = (name: string) =>
    !PUBLIC_PAGES.includes(name) && !name.startsWith('auth/');

type Layout = ComponentType<{ children: ReactNode }>;
let adminLayouts: { app: Layout; settings: Layout } | undefined;

/** Loaded together with the first admin page, so public pages stay small. */
const loadAdminLayouts = async () => {
    const [app, settings] = await Promise.all([
        import('@/layouts/app-layout'),
        import('@/layouts/settings/layout'),
    ]);

    adminLayouts = { app: app.default, settings: settings.default };
};

initializePerformance();
startHistoryGuard(); // before Inertia listens too

createInertiaApp({
    title: (title) =>
        title
            ? title.includes('Diva Ac')
                ? title
                : `${title} - ${appName}`
            : appName,
    resolve: async (name) => {
        const [page] = await Promise.all([
            pages[`./pages/${name}.tsx`](),
            hasAdminLayout(name) && !adminLayouts && loadAdminLayouts(),
        ]);

        return page.default;
    },
    layout: (name) => {
        if (name.startsWith('auth/')) {
            return AuthLayout;
        }

        if (!hasAdminLayout(name) || !adminLayouts) {
            return null;
        }

        return name.startsWith('settings/')
            ? [adminLayouts.app, adminLayouts.settings]
            : adminLayouts.app;
    },
    strictMode: true,
    withApp(app) {
        return (
            <LanguageProvider>
                <TooltipProvider delayDuration={0}>
                    {app}
                    <Toaster />
                </TooltipProvider>
            </LanguageProvider>
        );
    },
    progress: {
        color: '#dc2626',
    },
});

initializeTheme();
