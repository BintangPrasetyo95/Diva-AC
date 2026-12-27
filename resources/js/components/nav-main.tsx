import { Link } from '@inertiajs/react';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items }: { items: NavItem[] }) {
    // The detail page of a service belongs to the list of services.
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { setOpenMobile } = useSidebar();

    return (
        <SidebarMenu>
            {items.map((item) => {
                const isCurrent = isCurrentOrParentUrl(item.href);

                return (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrent}
                            tooltip={{
                                children: item.title,
                                className: 'text-sm',
                            }}
                            className={`h-auto min-h-12 gap-3 rounded-xl px-3 text-base font-semibold group-data-[collapsible=icon]:justify-center focus-visible:ring-ink [&>span:last-child]:whitespace-normal [&>svg]:size-5 ${
                                isCurrent
                                    ? 'bg-red-600! text-white! focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar'
                                    : 'text-ink hover:bg-soft hover:text-ink'
                            }`}
                        >
                            <Link
                                href={item.href}
                                aria-current={isCurrent ? 'page' : undefined}
                                onClick={() => setOpenMobile(false)}
                            >
                                {item.icon && <item.icon aria-hidden="true" />}
                                {/* Only read aloud when the menu is collapsed to icons. */}
                                <span className="leading-tight group-data-[collapsible=icon]:sr-only">
                                    {item.title}
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                );
            })}
        </SidebarMenu>
    );
}
