import { router, useForm, usePage } from '@inertiajs/react';
import { m, LazyMotion, domAnimation, AnimatePresence } from 'framer-motion';
import {
    UserPlus,
    Mail,
    Pencil,
    Trash2,
    X,
    CheckCircle2,
    Loader2,
    KeyRound,
    User as UserIcon,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { useLanguage } from '@/hooks/use-language';
import { fill, formatDate } from '@/lib/utils';

interface User {
    id: number;
    name: string;
    email: string;
    username: string;
    role: 'admin' | 'mekanik';
    created_at: string;
}

interface Props {
    users: User[];
}

export default function UserManagement({ users }: Props) {
    const { t, language } = useLanguage();
    const { auth } = usePage<{ auth: { user: { id: number } } }>().props;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            email: '',
            username: '',
            password: '',
            password_confirmation: '',
            role: 'admin' as 'admin' | 'mekanik',
        });

    const openCreateModal = () => {
        reset();
        clearErrors();
        setEditingUser(null);
        setIsModalOpen(true);
    };

    const openEditModal = (user: User) => {
        clearErrors();
        setEditingUser(user);
        setData({
            name: user.name,
            email: user.email,
            username: user.username,
            role: user.role,
            password: '',
            password_confirmation: '',
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        if (editingUser) {
            put(`/admin/users/${editingUser.id}`, {
                onSuccess: () => {
                    toast.success('User updated successfully');
                    closeModal();
                },
            });
        } else {
            post('/admin/users', {
                onSuccess: () => {
                    toast.success('User created successfully');
                    closeModal();
                },
            });
        }
    };

    const deleteUser = (user: User) => {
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

    const columns: Column<User>[] = [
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

    const actions = (user: User): RowAction[] => [
        {
            label: t('ui_edit'),
            icon: Pencil,
            primary: true,
            onSelect: () => openEditModal(user),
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
        <LazyMotion features={domAnimation}>
            <ListPage
                title={t('usr_title')}
                description={t('usr_desc')}
                action={{
                    label: t('dash_add_user'),
                    icon: UserPlus,
                    onClick: openCreateModal,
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

            {/* Modal Overlay */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <m.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeModal}
                            className="absolute inset-0 bg-[#1b1b18]/40 backdrop-blur-sm"
                        />
                        <m.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-xl overflow-hidden rounded-[2.5rem] bg-white shadow-2xl dark:bg-[#121212]"
                        >
                            <div className="flex items-center justify-between border-b border-[#1b1b18]/5 p-8 dark:border-white/5">
                                <h2 className="text-2xl font-black tracking-tight text-[#1b1b18] uppercase dark:text-white">
                                    {editingUser
                                        ? t('dash_edit_user')
                                        : t('dash_add_user')}
                                </h2>
                                <button
                                    onClick={closeModal}
                                    className="rounded-full p-2 hover:bg-[#1b1b18]/5 dark:hover:bg-white/5"
                                >
                                    <X className="size-6 text-[#1b1b18]/20" />
                                </button>
                            </div>

                            <form onSubmit={submit} className="space-y-6 p-8">
                                <div className="grid grid-cols-1 gap-6">
                                    <div className="space-y-2">
                                        <label className="ml-1 text-[10px] font-black tracking-widest text-[#1b1b18]/40 uppercase">
                                            {t('dash_full_name')}
                                        </label>
                                        <div className="relative">
                                            <UserIcon className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#1b1b18]/20" />
                                            <input
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-14 w-full rounded-2xl border-none bg-[#1b1b18]/5 pr-4 pl-12 text-sm font-bold focus:ring-2 focus:ring-red-600/20 dark:bg-white/5"
                                                placeholder={
                                                    t('placeholder_name') ||
                                                    'e.g. John Doe'
                                                }
                                            />
                                        </div>
                                        {errors.name && (
                                            <p className="ml-1 text-[10px] font-bold text-red-600 uppercase">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="ml-1 text-[10px] font-black tracking-widest text-[#1b1b18]/40 uppercase">
                                                {t('auth_email')}
                                            </label>
                                            <div className="relative">
                                                <Mail className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#1b1b18]/20" />
                                                <input
                                                    type="email"
                                                    value={data.email}
                                                    onChange={(e) =>
                                                        setData(
                                                            'email',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="h-14 w-full rounded-2xl border-none bg-[#1b1b18]/5 pr-4 pl-12 text-sm font-bold focus:ring-2 focus:ring-red-600/20 dark:bg-white/5"
                                                    placeholder={
                                                        t(
                                                            'placeholder_email',
                                                        ) || 'john@example.com'
                                                    }
                                                />
                                            </div>
                                            {errors.email && (
                                                <p className="ml-1 text-[10px] font-bold text-red-600 uppercase">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <label className="ml-1 text-[10px] font-black tracking-widest text-[#1b1b18]/40 uppercase">
                                                {t('auth_username')}
                                            </label>
                                            <div className="relative">
                                                <span className="absolute top-1/2 left-4 -translate-y-1/2 text-sm font-bold text-[#1b1b18]/20">
                                                    @
                                                </span>
                                                <input
                                                    value={data.username}
                                                    onChange={(e) =>
                                                        setData(
                                                            'username',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="h-14 w-full rounded-2xl border-none bg-[#1b1b18]/5 pr-4 pl-10 text-sm font-bold focus:ring-2 focus:ring-red-600/20 dark:bg-white/5"
                                                    placeholder={
                                                        t(
                                                            'placeholder_username',
                                                        ) || 'johndoe'
                                                    }
                                                />
                                            </div>
                                            {errors.username && (
                                                <p className="ml-1 text-[10px] font-bold text-red-600 uppercase">
                                                    {errors.username}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="ml-1 text-[10px] font-black tracking-widest text-[#1b1b18]/40 uppercase">
                                            {t('dash_system_role')}
                                        </label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {(
                                                ['admin', 'mekanik'] as const
                                            ).map((role) => (
                                                <button
                                                    key={role}
                                                    type="button"
                                                    onClick={() =>
                                                        setData('role', role)
                                                    }
                                                    className={`h-14 rounded-2xl border-2 text-xs font-black tracking-widest uppercase transition-all ${
                                                        data.role === role
                                                            ? 'border-red-600 bg-red-600/5 text-red-600'
                                                            : 'border-[#1b1b18]/5 bg-[#1b1b18]/2 text-[#1b1b18]/40 hover:border-[#1b1b18]/10'
                                                    }`}
                                                >
                                                    {role}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="ml-1 text-[10px] font-black tracking-widest text-[#1b1b18]/40 uppercase">
                                                {editingUser
                                                    ? t('dash_password') +
                                                      ' (Optional)'
                                                    : t('dash_password')}
                                            </label>
                                            <div className="relative">
                                                <KeyRound className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#1b1b18]/20" />
                                                <input
                                                    type="password"
                                                    value={data.password}
                                                    onChange={(e) =>
                                                        setData(
                                                            'password',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="h-14 w-full rounded-2xl border-none bg-[#1b1b18]/5 pr-4 pl-12 text-sm font-bold focus:ring-2 focus:ring-red-600/20 dark:bg-white/5"
                                                />
                                            </div>
                                            {errors.password && (
                                                <p className="ml-1 text-[10px] font-bold text-red-600 uppercase">
                                                    {errors.password}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <label className="ml-1 text-[10px] font-black tracking-widest text-[#1b1b18]/40 uppercase">
                                                {t('dash_confirm_password')}
                                            </label>
                                            <div className="relative">
                                                <KeyRound className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#1b1b18]/20" />
                                                <input
                                                    type="password"
                                                    value={
                                                        data.password_confirmation
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            'password_confirmation',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="h-14 w-full rounded-2xl border-none bg-[#1b1b18]/5 pr-4 pl-12 text-sm font-bold focus:ring-2 focus:ring-red-600/20 dark:bg-white/5"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="h-14 flex-1 rounded-full bg-[#1b1b18]/5 text-sm font-black tracking-widest text-[#1b1b18]/40 uppercase transition-all hover:bg-[#1b1b18]/10"
                                    >
                                        {t('dash_cancel')}
                                    </button>
                                    <button
                                        disabled={processing}
                                        className="flex h-14 flex-2 items-center justify-center gap-2 rounded-full bg-red-600 text-sm font-black tracking-widest text-white uppercase shadow-lg shadow-red-600/20 transition-all hover:bg-red-700 disabled:opacity-50"
                                    >
                                        {processing ? (
                                            <Loader2 className="size-4 animate-spin" />
                                        ) : (
                                            <CheckCircle2 className="size-4" />
                                        )}
                                        {editingUser
                                            ? t('dash_update_user')
                                            : t('dash_create_user')}
                                    </button>
                                </div>
                            </form>
                        </m.div>
                    </div>
                )}
            </AnimatePresence>
        </LazyMotion>
    );
}
