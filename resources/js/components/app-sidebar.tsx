import { Link, usePage } from '@inertiajs/react';
import {
    LayoutGrid,
    Wrench,
    Package,
    Users,
    Settings,
    Image as ImageIcon,
    ShieldCheck,
    ShoppingCart,
    Store,
    CircleUserRound,
    DatabaseBackup,
    Calendar,
    Car,
    Wallet,
    X,
} from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Button } from '@/components/ui/button';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
    useSidebar,
} from '@/components/ui/sidebar';
import { useLanguage } from '@/hooks/use-language';
import type { NavItem } from '@/types';

/** Not AppLogo: that one is for the public pages. */
function SidebarLogo() {
    const { t } = useLanguage();
    const isOpen = Boolean(usePage().props.isStoreOpen);

    return (
        <>
            <AppLogoIcon className="size-8 shrink-0" />
            <span className="flex flex-col gap-1.5 group-data-[collapsible=icon]:sr-only">
                <span className="text-xl leading-none font-black tracking-tighter text-ink uppercase">
                    Diva <span className="text-red-600">AC</span>
                </span>
                <span className="flex items-center gap-1.5 text-sm leading-none text-ink">
                    <span
                        aria-hidden="true"
                        className={`size-2.5 rounded-full ${isOpen ? 'bg-green-600' : 'border-2 border-control'}`}
                    />
                    {t(isOpen ? 'store_open' : 'store_closed')}
                </span>
            </span>
        </>
    );
}

export function AppSidebar() {
    const { t } = useLanguage();
    const { isMobile, setOpenMobile } = useSidebar();
    const { role } = usePage().props.auth.user;
    const isAdmin = role === 'admin';

    const groups: { label: string; items: (NavItem | false)[] }[] = [
        {
            label: t('nav_daily'),
            items:
                role === 'customer'
                    ? []
                    : [
                          {
                              title: t('dash_title'),
                              href: '/admin/dashboard',
                              icon: LayoutGrid,
                          },
                          isAdmin && {
                              title: t('dash_income'),
                              href: '/admin/income',
                              icon: Wallet,
                          },
                          {
                              title: t('dash_booking_queue'),
                              href: '/admin/booking-queue',
                              icon: Calendar,
                          },
                          {
                              title: t('nav_services'),
                              href: '/admin/services',
                              icon: Wrench,
                          },
                          {
                              title: t('inv_title'),
                              href: '/admin/inventory',
                              icon: Package,
                          },
                          isAdmin && {
                              title: t('sell_title'),
                              href: '/admin/spareparts/sell',
                              icon: ShoppingCart,
                          },
                          {
                              title: t('dash_stat_customers'),
                              href: '/admin/customers',
                              icon: Users,
                          },
                          {
                              title: t('dash_cars'),
                              href: '/admin/cars',
                              icon: Car,
                          },
                      ],
        },
        {
            label: t('nav_website'),
            items: [
                isAdmin && {
                    title: t('lsv_title'),
                    href: '/admin/landing-services',
                    icon: Settings,
                },
                isAdmin && {
                    title: t('gal_page_title'),
                    href: '/admin/gallery',
                    icon: ImageIcon,
                },
            ],
        },
        {
            label: t('dash_system'),
            items: [
                isAdmin && {
                    title: t('usr_title'),
                    href: '/admin/users',
                    icon: ShieldCheck,
                },
                isAdmin && {
                    title: t('dash_workshop_identity'),
                    href: '/admin/workshop-settings',
                    icon: Store,
                },
                isAdmin && {
                    title: t('bak_title'),
                    href: '/admin/backups',
                    icon: DatabaseBackup,
                },
                {
                    title: t('dash_my_account'),
                    href: '/admin/my-account',
                    icon: CircleUserRound,
                },
            ],
        },
    ];

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r-0"
            aria-label={t('nav_menu')}
        >
            <SidebarHeader>
                <SidebarMenu className="flex-row items-center">
                    <SidebarMenuItem className="min-w-0 flex-1">
                        <SidebarMenuButton
                            size="lg"
                            className="h-auto min-h-12 gap-3 group-data-[collapsible=icon]:justify-center focus-visible:ring-ink"
                            asChild
                        >
                            <Link href="/" onClick={() => setOpenMobile(false)}>
                                <SidebarLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    {isMobile && (
                        <li>
                            <Button
                                type="button"
                                variant="ghost"
                                size="touch-icon"
                                aria-label={t('ui_close')}
                                onClick={() => setOpenMobile(false)}
                            >
                                <X className="size-6" />
                            </Button>
                        </li>
                    )}
                </SidebarMenu>
            </SidebarHeader>

            {/* Short screens scroll, also when the menu is collapsed to icons. */}
            <SidebarContent className="group-data-[collapsible=icon]:overflow-x-hidden group-data-[collapsible=icon]:overflow-y-auto group-data-[collapsible=icon]:[scrollbar-width:none]">
                {groups.map(({ label, items }) => {
                    const shown = items.filter((item) => item !== false);

                    return (
                        shown.length > 0 && (
                            <SidebarGroup key={label}>
                                <SidebarGroupLabel className="px-3 text-sm font-medium text-ink-soft group-data-[collapsible=icon]:hidden">
                                    {label}
                                </SidebarGroupLabel>
                                <NavMain items={shown} />
                            </SidebarGroup>
                        )
                    );
                })}
            </SidebarContent>

            <SidebarFooter className="border-t border-line">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
