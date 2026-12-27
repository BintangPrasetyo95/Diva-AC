import { useForm } from '@inertiajs/react';
import { format } from 'date-fns';
import React from 'react';
import { toast } from 'sonner';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/ui/input';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';

interface BookingFormModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SERVICE_TYPES = ['inspection', 'cleaning', 'freon', 'repair', 'other'];

const today = () => format(new Date(), 'yyyy-MM-dd');

const EMPTY = {
    customer_name: '',
    customer_phone: '',
    car_model: '',
    booking_date: '',
    booking_time: '09:00',
    service_type: 'inspection',
    notes: '',
};

/** Staff add a booking for a customer who calls or walks in. */
export function BookingFormModal({ isOpen, onClose }: BookingFormModalProps) {
    const { t } = useLanguage();

    const {
        data,
        setData,
        setDefaults,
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
        () => ({ ...EMPTY, booking_date: today() }),
    );

    const handleSubmit = () => {
        post('/admin/booking-queue', {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                toast.success(
                    fill(t('bkg_created'), { name: data.customer_name }),
                );
            },
        });
    };

    const labels = {
        customer_name: t('cus_name'),
        customer_phone: t('booking_form_customer_phone'),
        car_model: t('booking_form_car_model'),
        booking_date: t('booking_form_date'),
        booking_time: t('booking_form_time'),
        service_type: t('booking_form_service_type'),
        notes: t('dash_notes'),
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={t('dash_create_booking')}
            maxWidthClassName="max-w-xl"
            onSubmit={handleSubmit}
            processing={processing}
        >
            <div className="space-y-5">
                <ErrorSummary errors={errors} labels={labels} />

                <Field
                    label={labels.customer_name}
                    required
                    error={errors.customer_name}
                >
                    {(control) => (
                        <Input
                            {...control}
                            value={data.customer_name}
                            onChange={(e) =>
                                setData('customer_name', e.target.value)
                            }
                            placeholder={t('placeholder_name')}
                            autoComplete="off"
                        />
                    )}
                </Field>

                <Field
                    label={labels.customer_phone}
                    required
                    error={errors.customer_phone}
                >
                    {(control) => (
                        <Input
                            {...control}
                            type="tel"
                            value={data.customer_phone}
                            onChange={(e) =>
                                setData('customer_phone', e.target.value)
                            }
                            placeholder={t('ui_example_phone')}
                            autoComplete="off"
                        />
                    )}
                </Field>

                <Field
                    label={labels.car_model}
                    required
                    hint={t('bkg_car_hint')}
                    error={errors.car_model}
                >
                    {(control) => (
                        <Input
                            {...control}
                            value={data.car_model}
                            onChange={(e) =>
                                setData('car_model', e.target.value)
                            }
                            autoComplete="off"
                        />
                    )}
                </Field>

                <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                    <Field
                        label={labels.booking_date}
                        required
                        error={errors.booking_date}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                type="date"
                                min={today()}
                                value={data.booking_date}
                                onChange={(e) =>
                                    setData('booking_date', e.target.value)
                                }
                            />
                        )}
                    </Field>
                    <Field
                        label={labels.booking_time}
                        required
                        error={errors.booking_time}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                type="time"
                                value={data.booking_time}
                                onChange={(e) =>
                                    setData('booking_time', e.target.value)
                                }
                            />
                        )}
                    </Field>
                </div>

                <Field
                    label={labels.service_type}
                    required
                    error={errors.service_type}
                >
                    {(control) => (
                        <select
                            {...control}
                            value={data.service_type}
                            onChange={(e) =>
                                setData('service_type', e.target.value)
                            }
                        >
                            {SERVICE_TYPES.map((type) => (
                                <option key={type} value={type}>
                                    {t(`service_opt_${type}`)}
                                </option>
                            ))}
                        </select>
                    )}
                </Field>

                <Field
                    label={labels.notes}
                    required={false}
                    error={errors.notes}
                >
                    {(control) => (
                        <textarea
                            {...control}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                        />
                    )}
                </Field>
            </div>
        </Modal>
    );
}
