import React from 'react';
import { Field } from '@/components/admin/ui/Field';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useLanguage } from '@/hooks/use-language';
import { contactLabel } from '@/lib/utils';

export interface CustomerOption {
    id: number;
    name: string;
    telp: string | null;
}

interface OwnerSelectProps {
    value: string;
    onChange: (id: string) => void;
    customers: CustomerOption[];
    error?: string;
}

/** Chooses the registered customer who owns the car. */
export function OwnerSelect({
    value,
    onChange,
    customers,
    error,
}: OwnerSelectProps) {
    const { t } = useLanguage();

    return (
        <Field
            label={t('car_owner')}
            required
            hint={t('car_owner_hint')}
            error={error}
        >
            {(control) => (
                <SearchableSelect
                    {...control}
                    value={value}
                    onChange={(id) => onChange(String(id))}
                    options={customers.map((customer) => ({
                        value: String(customer.id),
                        label: contactLabel(customer.name, customer.telp),
                    }))}
                />
            )}
        </Field>
    );
}
