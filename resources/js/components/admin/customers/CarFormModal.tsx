import { useForm } from '@inertiajs/react';
import React from 'react';
import { toast } from 'sonner';
import {
    CarFields,
    carLabels,
    EMPTY_CAR,
    withCapitalPlate,
} from '@/components/admin/cars/CarFields';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Modal } from '@/components/Modal';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';
import type { Customer } from '@/types/admin';

interface CarFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    targetCustomerForCar: Customer | null;
}

/** Adds a car to a customer of the customer list. */
export function CarFormModal({
    isOpen,
    onClose,
    targetCustomerForCar,
}: CarFormModalProps) {
    const { t } = useLanguage();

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
    } = useForm(EMPTY_CAR);

    useFillForm(
        { clearErrors, setDefaults, setData },
        isOpen,
        targetCustomerForCar?.id,
        () => EMPTY_CAR,
    );

    const handleSubmit = () => {
        if (!targetCustomerForCar) {
            return;
        }

        transform(withCapitalPlate);
        post(`/admin/customers/${targetCustomerForCar.id}/mobils`, {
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
            subtitle={
                targetCustomerForCar &&
                `${t('car_owner')}: ${targetCustomerForCar.nama_pelanggan}`
            }
            maxWidthClassName="max-w-xl"
            onSubmit={handleSubmit}
            processing={processing}
        >
            <div className="space-y-5">
                <ErrorSummary errors={errors} labels={carLabels(t)} />
                <CarFields data={data} errors={errors} onChange={setData} />
            </div>
        </Modal>
    );
}
