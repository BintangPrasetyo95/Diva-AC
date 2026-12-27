import React from 'react';
import { ChoiceGroup } from '@/components/admin/ui/ChoiceGroup';
import { Field } from '@/components/admin/ui/Field';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';

export const EMPTY_CONTACT = {
    nama_pelanggan: '',
    no_telp: '',
    email: '',
    jenis_kelamin: '' as '' | 'L' | 'P',
    alamat: '',
};

type ContactData = typeof EMPTY_CONTACT;

export const contactLabels = (t: (key: string) => string) => ({
    nama_pelanggan: t('cus_name'),
    no_telp: t('dash_phone_number'),
    email: t('dash_email'),
    jenis_kelamin: t('dash_gender'),
    alamat: t('dash_address'),
});

interface ContactFieldsProps {
    data: ContactData;
    errors: Partial<Record<keyof ContactData, string>>;
    onChange: (field: keyof ContactData, value: string) => void;
}

/** Name, phone, email, gender and address of a customer. The server wants all of them. */
export function ContactFields({ data, errors, onChange }: ContactFieldsProps) {
    const { t } = useLanguage();
    const labels = contactLabels(t);

    return (
        <>
            <Field
                label={labels.nama_pelanggan}
                required
                error={errors.nama_pelanggan}
            >
                {(control) => (
                    <Input
                        {...control}
                        value={data.nama_pelanggan}
                        onChange={(e) =>
                            onChange('nama_pelanggan', e.target.value)
                        }
                        placeholder={t('placeholder_name')}
                        autoComplete="off"
                    />
                )}
            </Field>
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                <Field
                    label={labels.no_telp}
                    required
                    hint={data.no_telp === '-' ? t('ui_phone_dash') : undefined}
                    error={errors.no_telp}
                >
                    {(control) => (
                        <Input
                            {...control}
                            type="tel"
                            value={data.no_telp}
                            onChange={(e) =>
                                onChange('no_telp', e.target.value)
                            }
                            placeholder={t('ui_example_phone')}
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
                            onChange={(e) => onChange('email', e.target.value)}
                            placeholder={t('placeholder_email')}
                            autoComplete="off"
                        />
                    )}
                </Field>
            </div>
            <ChoiceGroup
                label={labels.jenis_kelamin}
                required
                value={data.jenis_kelamin}
                onChange={(gender) => onChange('jenis_kelamin', gender)}
                options={[
                    ['L', t('acct_male')],
                    ['P', t('acct_female')],
                ]}
                error={errors.jenis_kelamin}
            />
            <Field label={labels.alamat} required error={errors.alamat}>
                {(control) => (
                    <textarea
                        {...control}
                        value={data.alamat}
                        onChange={(e) => onChange('alamat', e.target.value)}
                    />
                )}
            </Field>
        </>
    );
}
