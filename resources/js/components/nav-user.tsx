import { usePage } from '@inertiajs/react';
import { ChevronsUpDown } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useLanguage } from '@/hooks/use-language';

export function NavUser() {
    const { auth } = usePage().props;
    const { t } = useLanguage();
    const { state, isMobile } = useSidebar();

    if (!auth.user) {
        return null;
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            aria-label={`${t('nav_user_menu')}: ${auth.user.name}`}
                            className="gap-3 rounded-xl px-3 group-data-[collapsible=icon]:justify-center hover:bg-soft focus-visible:ring-ink data-[state=open]:bg-soft group-data-[collapsible=icon]:[&>:not(:first-child)]:hidden"
                            data-test="sidebar-menu-button"
                        >
                            <UserInfo user={auth.user} />
                            <ChevronsUpDown
                                aria-hidden="true"
                                className="ml-auto size-5"
                            />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-64 rounded-xl border-control bg-panel text-ink"
                        align="end"
                        side={
                            !isMobile && state === 'collapsed' ? 'right' : 'top'
                        }
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
