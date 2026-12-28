import { router, usePage } from '@inertiajs/react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { UserFormModal } from '@/components/admin/users/UserFormModal';
import type { StaffUser } from '@/components/admin/users/UserFormModal';
import { useLanguage } from '@/hooks/use-language';
import { fill, formatDate } from '@/lib/utils';

interface Props {
    users: StaffUser[];
}

export default function UserManagement({ users }: Props) {
    const { t, language } = useLanguage();
    const { auth } = usePage<{ auth: { user: { id: number } } }>().props;
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<StaffUser | null>(null);

    const openForm = (user: StaffUser | null) => {
        setEditingUser(user);
        setIsFormOpen(true);
    };

    const deleteUser = (user: StaffUser) => {
        const { name } = user;

        confirmAction({
            title: fill(t('ui_delete_title'), { name }),
            description: t(
                user.role === 'mekanik'
                    ? 'usr_delete_mechanic_desc'
                    : 'usr_delete_desc',
            ),
            confirmLabel: t('ui_delete'),
            run: (finish) =>
                router.delete(`/admin/users/${user.id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        toast.success(fill(t('ui_deleted'), { name }));
                    },
                    onError: () => {
                        toast.error(fill(t('ui_delete_failed'), { name }));
                    },
                    onFinish: finish,
                }),
        });
    };

    const columns: Column<StaffUser>[] = [
        {
            key: 'name',
            header: t('auth_name'),
            isTitle: true,
            cell: (user) => (
                <span className="font-bold">
                    {user.name}
                    {user.id === auth.user.id && ` (${t('usr_you')})`}
                </span>
            ),
        },
        {
            key: 'role',
            header: t('usr_role'),
            nowrap: true,
            cell: (user) => (
                <StatusBadge tone={user.role === 'admin' ? 'neutral' : 'info'}>
                    {t(`usr_role_${user.role}`)}
                </StatusBadge>
            ),
        },
        {
            key: 'username',
            header: t('auth_username'),
            cell: (user) => user.username || t('ui_not_filled'),
        },
        {
            key: 'email',
            header: t('dash_email'),
            cell: (user) => user.email || t('ui_not_filled'),
        },
        {
            key: 'created',
            header: t('usr_created'),
            nowrap: true,
            cell: (user) => formatDate(user.created_at, language),
        },
    ];

    const actions = (user: StaffUser): RowAction[] => [
        {
            label: t('ui_edit'),
            icon: Pencil,
            primary: true,
            onSelect: () => openForm(user),
        },
        // The server refuses to delete your own account.
        ...(user.id === auth.user.id
            ? []
            : [
                  {
                      label: t('ui_delete'),
                      icon: Trash2,
                      destructive: true,
                      onSelect: () => deleteUser(user),
                  },
              ]),
    ];

    return (
        <>
            <ListPage
                title={t('usr_title')}
                description={t('usr_desc')}
                action={{
                    label: t('dash_add_user'),
                    icon: UserPlus,
                    onClick: () => openForm(null),
                }}
            >
                <DataList
                    rows={users}
                    columns={columns}
                    actions={actions}
                    tableFrom="xl"
                    rowName={(user) => user.name}
                    empty={t('usr_empty')}
                />
            </ListPage>

            <UserFormModal
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingUser(null);
                }}
                editingUser={editingUser}
                isOwnAccount={editingUser?.id === auth.user.id}
            />
        </>
    );
}

UserManagement.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'usr_title', href: '/admin/users' },
    ],
};
