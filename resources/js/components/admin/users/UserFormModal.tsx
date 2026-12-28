import { useForm } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { ChoiceGroup } from '@/components/admin/ui/ChoiceGroup';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import { PasswordFields } from '@/components/admin/ui/PasswordFields';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/ui/input';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';
import { edit as editSecurity } from '@/routes/security';

export interface StaffUser {
    id: number;
    name: string;
    email: string | null;
    username: string | null;
    role: 'admin' | 'mekanik';
    created_at: string;
}

interface UserFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingUser: StaffUser | null;
    /** No role (the server refuses it) and no password (that is on the security page). */
    isOwnAccount: boolean;
}

const EMPTY = {
    name: '',
    email: '',
    username: '',
    role: '' as '' | StaffUser['role'],
    password: '',
    password_confirmation: '',
};

export function UserFormModal({
    isOpen,
    onClose,
    editingUser,
    isOwnAccount,
}: UserFormModalProps) {
    const { t } = useLanguage();

    const {
        data,
        setData,
        setDefaults,
        post,
        put,
        processing,
        errors,
        clearErrors,
        isDirty,
    } = useForm(EMPTY);

    useFillForm(
        { clearErrors, setDefaults, setData },
        isOpen,
        editingUser?.id,
        () =>
            editingUser
                ? {
                      ...EMPTY,
                      name: editingUser.name,
                      email: editingUser.email ?? '',
                      username: editingUser.username ?? '',
                      role: editingUser.role,
                  }
                : EMPTY,
    );

    const handleSubmit = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                toast.success(
                    fill(t(editingUser ? 'usr_updated' : 'usr_added'), {
                        name: data.name,
                    }),
                );
            },
        };

        if (editingUser) {
            put(`/admin/users/${editingUser.id}`, options);
        } else {
            post('/admin/users', options);
        }
    };

    const labels = {
        name: t('dash_full_name'),
        email: t('dash_email'),
        username: t('auth_username'),
        role: t('usr_role'),
        password: t('dash_password'),
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={editingUser ? t('usr_edit') : t('dash_add_user')}
            subtitle={editingUser?.name}
            maxWidthClassName="max-w-xl"
            onSubmit={handleSubmit}
            processing={processing}
        >
            <div className="space-y-5">
                <ErrorSummary errors={errors} labels={labels} />

                <Field label={labels.name} required error={errors.name}>
                    {(control) => (
                        <Input
                            {...control}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder={t('placeholder_name')}
                            autoComplete="off"
                        />
                    )}
                </Field>

                <Field label={labels.email} required error={errors.email}>
                    {(control) => (
                        <Input
                            {...control}
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder={t('placeholder_email')}
                            autoComplete="off"
                        />
                    )}
                </Field>

                <Field
                    label={labels.username}
                    required
                    hint={t('usr_username_hint')}
                    error={errors.username}
                >
                    {(control) => (
                        <Input
                            {...control}
                            value={data.username}
                            onChange={(e) =>
                                setData('username', e.target.value)
                            }
                            autoComplete="off"
                            autoCapitalize="none"
                        />
                    )}
                </Field>

                <ChoiceGroup
                    label={labels.role}
                    required
                    value={data.role}
                    onChange={(role) => setData('role', role)}
                    options={[
                        ['admin', t('usr_role_admin')],
                        ['mekanik', t('usr_role_mekanik')],
                    ]}
                    hint={isOwnAccount ? t('err_own_role') : undefined}
                    disabled={isOwnAccount}
                    error={errors.role}
                />

                {isOwnAccount ? (
                    // Changed here, the server logs you out before it says that it was saved.
                    <div className="text-base">
                        <p>{t('usr_own_password')}</p>
                        <a
                            href={editSecurity().url}
                            target="_blank"
                            rel="noopener"
                            className="inline-flex min-h-12 items-center gap-2 rounded-lg font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ink"
                        >
                            {t('usr_own_password_link')}
                            <ExternalLink
                                aria-hidden="true"
                                className="size-5 shrink-0"
                            />
                        </a>
                    </div>
                ) : (
                    <PasswordFields
                        data={data}
                        onChange={setData}
                        error={errors.password}
                        required={!editingUser}
                        hint={editingUser ? t('ui_password_keep') : undefined}
                    />
                )}
            </div>
        </Modal>
    );
}
