import { useForm } from '@inertiajs/react';
import React from 'react';
import { toast } from 'sonner';
import {
    CarFields,
    carLabels,
    carValues,
    EMPTY_CAR,
    withCapitalPlate,
} from '@/components/admin/cars/CarFields';
import { OwnerSelect } from '@/components/admin/cars/OwnerSelect';
import type { CustomerOption } from '@/components/admin/cars/OwnerSelect';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Modal } from '@/components/Modal';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';
import type { Mobil } from '@/types/admin';

interface CarEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    customers: CustomerOption[];
    editingCar: Mobil | null;
}

export function CarEditModal({
    isOpen,
    onClose,
    customers,
    editingCar,
}: CarEditModalProps) {
    const { t } = useLanguage();

    const {
        data,
        setData,
        setDefaults,
        transform,
        put,
        processing,
        errors,
        clearErrors,
        isDirty,
    } = useForm({ id_pelanggan: '', ...EMPTY_CAR });

    useFillForm(
        { clearErrors, setDefaults, setData },
        isOpen,
        editingCar?.id,
        () => ({
            // Empty when the owner is deleted: someone has to choose a new one.
            id_pelanggan: editingCar?.pelanggan
                ? String(editingCar.pelanggan.id)
                : '',
            ...(editingCar ? carValues(editingCar) : EMPTY_CAR),
        }),
    );

    const handleSubmit = () => {
        if (!editingCar) {
            return;
        }

        transform(withCapitalPlate);
        put(`/admin/cars/${editingCar.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                toast.success(t('dash_car_updated'));
            },
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={t('car_edit')}
            subtitle={editingCar?.no_polisi}
            maxWidthClassName="max-w-xl"
            onSubmit={handleSubmit}
            processing={processing}
        >
            <div className="space-y-5">
                <ErrorSummary
                    errors={errors}
                    labels={{ id_pelanggan: t('car_owner'), ...carLabels(t) }}
                />
                <OwnerSelect
                    value={data.id_pelanggan}
                    onChange={(id) => setData('id_pelanggan', id)}
                    customers={customers}
                    error={errors.id_pelanggan}
                />
                <CarFields data={data} errors={errors} onChange={setData} />
            </div>
        </Modal>
    );
}
