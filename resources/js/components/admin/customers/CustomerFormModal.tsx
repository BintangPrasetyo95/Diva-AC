import { useForm } from '@inertiajs/react';
import React from 'react';
import { toast } from 'sonner';
import {
    ContactFields,
    contactLabels,
    EMPTY_CONTACT,
} from '@/components/admin/customers/ContactFields';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import { PasswordFields } from '@/components/admin/ui/PasswordFields';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/ui/input';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';
import type { Customer } from '@/types/admin';

interface CustomerFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingCustomer: Customer | null;
}

const EMPTY = {
    ...EMPTY_CONTACT,
    username: '',
    password: '',
    password_confirmation: '',
};

export function CustomerFormModal({
    isOpen,
    onClose,
    editingCustomer,
}: CustomerFormModalProps) {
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
        editingCustomer?.id,
        (): typeof EMPTY =>
            editingCustomer
                ? {
                      ...EMPTY,
                      nama_pelanggan: editingCustomer.nama_pelanggan,
                      no_telp: editingCustomer.no_telp ?? '',
                      email: editingCustomer.email ?? '',
                      jenis_kelamin: editingCustomer.jenis_kelamin ?? '',
                      alamat: editingCustomer.alamat ?? '',
                      username: editingCustomer.username ?? '',
                  }
                : EMPTY,
    );

    const handleSubmit = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                toast.success(
                    fill(t(editingCustomer ? 'cus_updated' : 'cus_created'), {
                        name: data.nama_pelanggan,
                    }),
                );
            },
        };

        if (editingCustomer) {
            put(`/admin/customers/${editingCustomer.id}`, options);
        } else {
            post('/admin/customers', options);
        }
    };

    const contact = contactLabels(t);

    // Customers added with a service have no gender or address yet, and the server
    // does not save them without. Say so before someone presses Save.
    const missing = editingCustomer
        ? (Object.keys(contact) as (keyof typeof contact)[]).filter(
              (field) => !editingCustomer[field],
          )
        : [];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={editingCustomer ? t('cus_edit') : t('dash_add_customer')}
            subtitle={editingCustomer?.nama_pelanggan}
            maxWidthClassName="max-w-xl"
            onSubmit={handleSubmit}
            processing={processing}
        >
            <div className="space-y-5">
                <ErrorSummary
                    errors={errors}
                    labels={{
                        ...contact,
                        username: t('auth_username'),
                        password: t('dash_password'),
                    }}
                />

                {missing.length > 0 && (
                    <p className="rounded-xl border border-control bg-soft p-4">
                        {fill(t('cus_missing'), {
                            fields: missing
                                .map((field) => contact[field])
                                .join(', '),
                        })}
                    </p>
                )}

                <ContactFields data={data} errors={errors} onChange={setData} />

                <h3 className="border-t border-line pt-5 text-lg font-bold">
                    {t('cus_account')}
                </h3>

                <Field
                    label={t('auth_username')}
                    required={false}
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
                <PasswordFields
                    data={data}
                    onChange={setData}
                    error={errors.password}
                    required={false}
                    hint={t(
                        editingCustomer
                            ? 'ui_password_keep'
                            : 'cus_password_hint',
                    )}
                />
            </div>
        </Modal>
    );
}
