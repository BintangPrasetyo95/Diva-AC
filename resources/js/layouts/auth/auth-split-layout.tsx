import { Link, usePage } from '@inertiajs/react';
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion';
import { ArrowLeft, Menu } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import AppearanceToggleTab from '@/components/appearance-tabs';
import DecorationBoundary from '@/components/decoration-boundary';
import { useHydrated } from '@/hooks/use-hydrated';
import { useLanguage } from '@/hooks/use-language';
import { useIsLite } from '@/hooks/use-performance';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

// three.js / drei are heavy; keep them out of the entry bundle.
const FluidBubblesScene = lazy(() => import('@/components/FluidBubblesScene'));
const Preloader = lazy(() => import('@/components/landing/Preloader'));

// Separate component so it always re-renders on language change,
// even if the parent layout is memoized by the React compiler.
function AuthPageHeading({
    titleKey,
    descKey,
}: {
    titleKey?: string;
    descKey?: string;
}) {
    const { t } = useLanguage();

    return (
        <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-xl font-medium">{t(titleKey ?? '')}</h1>
            <p className="text-sm text-balance text-muted-foreground">
                {t(descKey ?? '')}
            </p>
        </div>
    );
}

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { language, setLanguage, t } = useLanguage();
    const [isLoaded, setIsLoaded] = useState(false);
    const isLite = useIsLite();
    const has3d = useHydrated() && !isLite;
    const isReady = isLite || isLoaded; // nothing to wait for without 3D

    return (
        <LazyMotion features={domAnimation}>
            {has3d && (
                <Suspense fallback={null}>
                    <Preloader onLoadingComplete={() => setIsLoaded(true)} />
                </Suspense>
            )}
            <m.div
                initial={{ opacity: 0, y: 20 }}
                animate={{
                    opacity: isReady ? 1 : 0,
                    y: isReady ? 0 : 20,
                }}
                transition={{
                    duration: 1.5,
                    ease: [0.22, 1, 0.36, 1], // Custom easeOutExpo
                    delay: 0.2, // Small delay to sync better with preloader exit
                }}
                className="relative"
            >
                <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
                    {/* 3D bubbles background - covers full screen on mobile, left 50% on desktop */}
                    <div className="absolute inset-0 z-0 lg:w-1/2">
                        {has3d && (
                            <DecorationBoundary>
                                <Suspense fallback={null}>
                                    <FluidBubblesScene />
                                </Suspense>
                            </DecorationBoundary>
                        )}
                    </div>

                    {/* Left Column (hidden on mobile, shown on desktop) */}
                    <div className="relative hidden h-full flex-col p-10 text-[#1b1b18] lg:flex lg:border-r lg:border-[#1b1b18]/10 dark:text-white dark:lg:border-white/10">
                        <Link
                            href={home()}
                            className="relative z-20 flex items-center text-lg font-medium"
                        >
                            <AppLogoIcon className="mr-2 size-8 fill-current" />
                            {name}
                        </Link>
                    </div>

                    {/* Right Column / Main Content */}
                    <div className="relative z-10 flex h-full w-full items-center justify-center lg:p-8">
                        {/* Top Left: Back Button */}
                        <Link
                            href={home()}
                            className="absolute top-6 left-6 flex h-10 w-10 items-center justify-center rounded-full bg-[#1b1b18]/5 text-[#1b1b18] transition-colors hover:bg-[#1b1b18]/10 sm:top-8 sm:left-8 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Link>

                        {/* Top Right: Menu Toggle */}
                        <div className="absolute top-6 right-6 z-50 flex flex-col items-end gap-2 sm:top-8 sm:right-8">
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-all active:scale-95 ${isMenuOpen ? 'border-red-600 bg-red-600 text-white' : 'border-[#1b1b18]/10 bg-[#1b1b18]/5 text-[#1b1b18] hover:bg-[#1b1b18]/10 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20'}`}
                            >
                                <Menu
                                    className={`size-5 transition-transform ${isMenuOpen ? 'rotate-90' : ''}`}
                                />
                            </button>

                            <AnimatePresence>
                                {isMenuOpen && (
                                    <m.div
                                        initial={{
                                            opacity: 0,
                                            y: -20,
                                            scale: 0.95,
                                        }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{
                                            opacity: 0,
                                            y: -20,
                                            scale: 0.95,
                                        }}
                                        className="flex min-w-[220px] flex-col gap-4 rounded-3xl border border-[#1b1b18]/10 bg-white/90 p-6 shadow-2xl backdrop-blur-xl dark:border-white/20 dark:bg-black/80"
                                    >
                                        <div className="flex flex-col gap-2">
                                            <span className="mb-2 text-[10px] font-bold tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                                                {t('language')}
                                            </span>
                                            <div className="flex items-center gap-1 rounded-full border border-[#1b1b18]/10 bg-[#1b1b18]/5 p-1 dark:border-white/10 dark:bg-white/5">
                                                <button
                                                    onClick={() =>
                                                        setLanguage('id')
                                                    }
                                                    className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-all ${language === 'id' ? 'bg-red-600 text-white shadow-md' : 'text-[#1b1b18]/60 hover:bg-[#1b1b18]/5 hover:text-[#1b1b18] dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white'}`}
                                                >
                                                    ID
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setLanguage('en')
                                                    }
                                                    className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-all ${language === 'en' ? 'bg-red-600 text-white shadow-md' : 'text-[#1b1b18]/60 hover:bg-[#1b1b18]/5 hover:text-[#1b1b18] dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white'}`}
                                                >
                                                    EN
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <span className="mb-2 text-[10px] font-bold tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                                                {t('appearance')}
                                            </span>
                                            <AppearanceToggleTab />
                                        </div>
                                    </m.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Outer Form Container */}
                        <div className="z-10 mx-auto flex w-full flex-col justify-center px-4 sm:max-w-[440px] sm:px-6 lg:w-[350px] lg:max-w-none lg:p-0">
                            {/* Logo at the top of the form */}
                            <div className="mb-4 flex justify-center">
                                <Link
                                    href={home()}
                                    className="flex items-center"
                                >
                                    <AppLogoIcon className="h-16 w-16 lg:h-20 lg:w-20" />
                                </Link>
                            </div>

                            {/* Glassmorphic card for mobile/small screens, flat/simple layout for desktop */}
                            <div className="flex flex-col space-y-6 rounded-3xl border border-zinc-200/50 bg-white/40 p-6 shadow-2xl backdrop-blur-xl sm:p-8 lg:border-none lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none dark:border-white/10 dark:bg-black/35">
                                <AuthPageHeading
                                    titleKey={title}
                                    descKey={description}
                                />
                                {children}
                            </div>
                        </div>
                    </div>
                </div>
            </m.div>
        </LazyMotion>
    );
}
