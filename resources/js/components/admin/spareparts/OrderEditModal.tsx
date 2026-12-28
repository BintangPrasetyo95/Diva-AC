import { useForm } from '@inertiajs/react';
import React from 'react';
import { toast } from 'sonner';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import {
    linesTotal,
    newLineKey,
    partLabels,
    PartLines,
    partsPayload,
} from '@/components/admin/ui/LineItems';
import type { PartLine } from '@/components/admin/ui/LineItems';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/ui/input';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';
import { plainAmount } from '@/lib/money';
import { fill, formatRupiah } from '@/lib/utils';
import type { Sparepart } from '@/types/admin';
import type { FlashToast } from '@/types/ui';

interface OrderItem {
    id_sparepart: number;
    nama_sparepart: string;
    jumlah: number;
    harga_satuan: string;
}

interface Order {
    id: number;
    customer_name: string;
    customer_phone: string;
    address: string;
    total_harga: string;
    items: OrderItem[];
}

interface OrderEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    order: Order | null;
    spareparts: Pick<Sparepart, 'id' | 'nama_sparepart' | 'harga_sparepart'>[];
}

const linesOf = (order: Order): PartLine[] =>
    order.items.map((item) => ({
        key: newLineKey(),
        id: String(item.id_sparepart),
        qty: String(item.jumlah),
        price: plainAmount(item.harga_satuan),
    }));

export function OrderEditModal({
    isOpen,
    onClose,
    order,
    spareparts,
}: OrderEditModalProps) {
    const { t } = useLanguage();

    const {
        data,
        setData,
        setDefaults,
        setError,
        transform,
        put,
        processing,
        errors: formErrors,
        clearErrors,
        isDirty,
    } = useForm({
        customer_name: '',
        customer_phone: '',
        address: '',
        items: [] as PartLine[],
    });

    // Also has the lines: `items.0.jumlah`.
    const errors: Partial<Record<string, string>> = formErrors;

    useFillForm(
        { clearErrors, setDefaults, setData },
        isOpen,
        order?.id,
        () => ({
            customer_name: order?.customer_name ?? '',
            customer_phone: order?.customer_phone ?? '',
            address: order?.address ?? '',
            items: order ? linesOf(order) : [],
        }),
    );

    const handleSubmit = () => {
        if (!order) {
            return;
        }

        transform(({ items, ...values }) => ({
            ...values,
            items: partsPayload(items),
        }));
        put(`/admin/spareparts/sell/${order.id}`, {
            preserveScroll: true,
            onSuccess: (page) => {
                onClose();

                // A refusal (already verified) shows its own message.
                const refusal = page.flash?.toast as FlashToast | undefined;

                if (refusal?.type !== 'error') {
                    toast.success(fill(t('sell_updated'), { id: order.id }));
                }
            },
            onError: (received) => {
                if (received.items?.endsWith('is required.')) {
                    setError('items', t('sell_items_needed'));
                }
            },
        });
    };

    const labels: Record<string, string> = {
        customer_name: t('cus_name'),
        customer_phone: t('dash_phone_number'),
        address: t('sell_address'),
        ...partLabels(t, 'items', data.items.length),
    };

    /** The server sends '-' for an empty name, phone or address. */
    const dashHint = (value: string) =>
        value === '-' ? t('ui_phone_dash') : undefined;

    // Parts that were deleted from the stock are not on the order any more.
    const savedTotal = Number(order?.total_harga ?? 0);
    const openedTotal = order ? linesTotal(linesOf(order)) : 0;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={t('sell_edit')}
            subtitle={order && `#${order.id}`}
            maxWidthClassName="max-w-3xl"
            onSubmit={handleSubmit}
            processing={processing}
            summary={
                <p className="flex flex-wrap items-baseline justify-between gap-x-3 sm:justify-start">
                    <span className="font-semibold">{t('dash_total')}</span>
                    <span className="text-xl font-bold wrap-anywhere">
                        {formatRupiah(linesTotal(data.items))}
                    </span>
                </p>
            }
        >
            <div className="space-y-5">
                <ErrorSummary errors={errors} labels={labels} />

                {Math.abs(savedTotal - openedTotal) >= 1 && (
                    <p className="rounded-xl border border-control bg-soft p-4">
                        {fill(t('svc_total_changed'), {
                            saved: formatRupiah(savedTotal),
                            lines: formatRupiah(openedTotal),
                        })}
                    </p>
                )}

                <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                    <Field
                        label={labels.customer_name}
                        required
                        hint={dashHint(data.customer_name)}
                        error={errors.customer_name}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                value={data.customer_name}
                                onChange={(e) =>
                                    setData('customer_name', e.target.value)
                                }
                                autoComplete="off"
                            />
                        )}
                    </Field>
                    <Field
                        label={labels.customer_phone}
                        required
                        hint={dashHint(data.customer_phone)}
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
                                autoComplete="off"
                            />
                        )}
                    </Field>
                </div>

                <Field
                    label={labels.address}
                    required
                    hint={dashHint(data.address)}
                    error={errors.address}
                >
                    {(control) => (
                        <textarea
                            {...control}
                            value={data.address}
                            onChange={(e) => setData('address', e.target.value)}
                        />
                    )}
                </Field>

                <PartLines
                    lines={data.items}
                    onChange={(lines) => setData('items', lines)}
                    onRemove={() => clearErrors()}
                    parts={spareparts}
                    savedParts={(order?.items ?? []).map((item) => ({
                        id: item.id_sparepart,
                        nama_sparepart: item.nama_sparepart,
                        harga_sparepart: item.harga_satuan,
                    }))}
                    errors={errors}
                    field="items"
                    title={t('sell_order_items')}
                    fixedPrice
                />
            </div>
        </Modal>
    );
}
