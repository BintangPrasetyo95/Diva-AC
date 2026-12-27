import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
}: {
    user: User;
    showEmail?: boolean;
}) {
    const getInitials = useInitials();

    return (
        <>
            <Avatar className="size-8 overflow-hidden rounded-full">
                <AvatarImage src={user.avatar} alt="" />
                <AvatarFallback
                    aria-hidden="true"
                    className="bg-soft text-sm font-semibold text-ink"
                >
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1 text-left text-base leading-tight text-ink">
                <span className="truncate font-semibold">{user.name}</span>
                {showEmail && (
                    <span className="text-sm wrap-anywhere text-ink-soft">
                        {user.email}
                    </span>
                )}
            </span>
        </>
    );
}
