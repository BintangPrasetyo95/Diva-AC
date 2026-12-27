import { useForm } from '@inertiajs/react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import {
    CarFields,
    carLabels,
    EMPTY_CAR,
    withCapitalPlate,
} from '@/components/admin/cars/CarFields';
import { OwnerSelect } from '@/components/admin/cars/OwnerSelect';
import type { CustomerOption } from '@/components/admin/cars/OwnerSelect';
import {
    ContactFields,
    contactLabels,
    EMPTY_CONTACT,
} from '@/components/admin/customers/ContactFields';
import { ChoiceGroup } from '@/components/admin/ui/ChoiceGroup';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Modal } from '@/components/Modal';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';

interface CarCreateModalProps {
    isOpen: boolean;
    onClose: () => void;
    customers: CustomerOption[];
}

const EMPTY = { id_pelanggan: '', ...EMPTY_CONTACT, ...EMPTY_CAR };

export function CarCreateModal({
    isOpen,
    onClose,
    customers,
}: CarCreateModalProps) {
    const { t } = useLanguage();
    const [ownerMode, setOwnerMode] = useState<'known' | 'new'>('known');

    const {
        data,
        setData,
        setDefaults,
        transform,
        post,
        processing,
        errors,
        clearErrors,
        isDirty,
    } = useForm(EMPTY);

    useFillForm(
        { clearErrors, setDefaults, setData },
        isOpen,
        undefined,
        () => EMPTY,
    );

    // Start with a registered customer again after closing.
    const [wasOpen, setWasOpen] = useState(isOpen);

    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        setOwnerMode('known');
    }

    const handleSubmit = () => {
        transform(withCapitalPlate);
        post(ownerMode === 'new' ? '/admin/cars/with-user' : '/admin/cars', {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                toast.success(t('dash_car_created'));
            },
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={t('dash_add_car')}
            maxWidthClassName="max-w-xl"
            onSubmit={handleSubmit}
            processing={processing}
        >
            <div className="space-y-5">
                <ErrorSummary
                    errors={errors}
                    labels={{
                        id_pelanggan: t('car_owner'),
                        ...contactLabels(t),
                        ...carLabels(t),
                    }}
                />
                <ChoiceGroup
                    label={t('svc_owner_mode')}
                    value={ownerMode}
                    onChange={(mode) => {
                        clearErrors();
                        setOwnerMode(mode);
                    }}
                    options={[
                        ['known', t('car_owner_known')],
                        ['new', t('car_owner_new')],
                    ]}
                />
                {ownerMode === 'known' ? (
                    <OwnerSelect
                        value={data.id_pelanggan}
                        onChange={(id) => setData('id_pelanggan', id)}
                        customers={customers}
                        error={errors.id_pelanggan}
                    />
                ) : (
                    <ContactFields
                        data={data}
                        errors={errors}
                        onChange={setData}
                    />
                )}
                <h3 className="border-t border-line pt-5 text-lg font-bold">
                    {t('car_section')}
                </h3>
                <CarFields data={data} errors={errors} onChange={setData} />
            </div>
        </Modal>
    );
}
