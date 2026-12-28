import { Link, router } from '@inertiajs/react';
import { LogOut, Settings, Zap } from 'lucide-react';
import {
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useSidebar } from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { useLanguage } from '@/hooks/use-language';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit as editLook } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import type { User } from '@/types';

const itemClassName =
    'min-h-12 w-full cursor-pointer gap-3 rounded-lg px-3 text-base text-ink focus:bg-soft focus:text-ink [&_svg]:size-5 [&_svg]:text-current';

export function UserMenuContent({ user }: { user: User }) {
    const { t } = useLanguage();
    const cleanup = useMobileNavigation();
    const { setOpenMobile } = useSidebar();

    const leave = () => {
        cleanup();
        setOpenMobile(false);
    };

    return (
        <>
            <DropdownMenuLabel className="flex items-center gap-3 px-3 py-2 font-normal">
                <UserInfo user={user} showEmail={true} />
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className={itemClassName}>
                <Link href={edit()} onClick={leave}>
                    <Settings aria-hidden="true" />
                    {t('nav_account_settings')}
                </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={itemClassName}>
                <Link href={editLook()} onClick={leave}>
                    <Zap aria-hidden="true" />
                    {t('nav_look')}
                </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={itemClassName}>
                <Link
                    href={logout()}
                    as="button"
                    onClick={() => {
                        leave();
                        router.flushAll();
                    }}
                    data-test="logout-button"
                >
                    <LogOut aria-hidden="true" />
                    {t('auth_logout')}
                </Link>
            </DropdownMenuItem>
        </>
    );
}
