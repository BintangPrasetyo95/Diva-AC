import { useForm } from '@inertiajs/react';
import React from 'react';
import { toast } from 'sonner';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import { FileInput } from '@/components/admin/ui/FileInput';
import { MoneyInput } from '@/components/admin/ui/MoneyInput';
import { Modal } from '@/components/Modal';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';
import { plainAmount } from '@/lib/money';
import type { Sparepart } from '@/types/admin';

interface InventoryFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingPart: Sparepart | null;
}

const EMPTY = {
    nama_sparepart: '',
    tipe_sparepart: '',
    harga_sparepart: '',
    stock_sparepart: '',
    // The server compares it: a service may use the part while this form is open.
    opened_stock: '',
    is_public: true,
    keterangan: '',
    image_file: null as File | null,
    _method: 'post',
};

export function InventoryFormModal({
    isOpen,
    onClose,
    editingPart,
}: InventoryFormModalProps) {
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
        editingPart?.id,
        () =>
            editingPart
                ? {
                      nama_sparepart: editingPart.nama_sparepart,
                      tipe_sparepart: editingPart.tipe_sparepart ?? '',
                      harga_sparepart: plainAmount(editingPart.harga_sparepart),
                      stock_sparepart: editingPart.stock_sparepart.toString(),
                      opened_stock: editingPart.stock_sparepart.toString(),
                      is_public: editingPart.is_public ?? true,
                      keterangan: editingPart.keterangan || '',
                      image_file: null,
                      _method: 'put',
                  }
                : EMPTY,
    );

    const handleSubmit = () => {
        post(
            editingPart
                ? `/admin/inventory/${editingPart.id}`
                : '/admin/inventory',
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                    toast.success(
                        t(
                            editingPart
                                ? 'msg_sparepart_updated'
                                : 'msg_sparepart_added',
                        ),
                    );
                },
            },
        );
    };

    const labels = {
        nama_sparepart: t('inv_name'),
        tipe_sparepart: t('inv_type'),
        harga_sparepart: t('inv_price'),
        stock_sparepart: t('inv_stock'),
        keterangan: t('dash_notes'),
        image_file: t('inv_photo'),
        image: t('inv_photo'),
    };
    // The server reports a photo that could not be stored under `image`.
    const imageError =
        errors.image_file ?? (errors as Record<string, string>).image;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={editingPart ? t('inv_edit') : t('dash_add_part')}
            subtitle={editingPart?.nama_sparepart}
            maxWidthClassName="max-w-xl"
            onSubmit={handleSubmit}
            processing={processing}
        >
            <div className="space-y-5">
                <ErrorSummary errors={errors} labels={labels} />

                <Field
                    label={labels.nama_sparepart}
                    required
                    error={errors.nama_sparepart}
                >
                    {(control) => (
                        <Input
                            {...control}
                            value={data.nama_sparepart}
                            onChange={(e) =>
                                setData('nama_sparepart', e.target.value)
                            }
                            placeholder={t('inv_name_example')}
                            autoComplete="off"
                        />
                    )}
                </Field>

                <Field
                    label={labels.tipe_sparepart}
                    required
                    error={errors.tipe_sparepart}
                >
                    {(control) => (
                        <Input
                            {...control}
                            value={data.tipe_sparepart}
                            onChange={(e) =>
                                setData('tipe_sparepart', e.target.value)
                            }
                            placeholder={t('inv_type_example')}
                            autoComplete="off"
                        />
                    )}
                </Field>

                <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                    <Field
                        label={labels.harga_sparepart}
                        required
                        hint={t('inv_price_hint')}
                        error={errors.harga_sparepart}
                    >
                        {(control) => (
                            <MoneyInput
                                {...control}
                                value={data.harga_sparepart}
                                onChange={(price) =>
                                    setData('harga_sparepart', price)
                                }
                            />
                        )}
                    </Field>

                    <Field
                        label={labels.stock_sparepart}
                        required
                        hint={t('inv_stock_hint')}
                        error={errors.stock_sparepart}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                type="number"
                                inputMode="numeric"
                                value={data.stock_sparepart}
                                onChange={(e) =>
                                    setData('stock_sparepart', e.target.value)
                                }
                                autoComplete="off"
                            />
                        )}
                    </Field>
                </div>

                <Field
                    label={labels.keterangan}
                    required={false}
                    error={errors.keterangan}
                >
                    {(control) => (
                        <textarea
                            {...control}
                            value={data.keterangan}
                            onChange={(e) =>
                                setData('keterangan', e.target.value)
                            }
                        />
                    )}
                </Field>

                <Field
                    label={labels.image_file}
                    required={false}
                    hint={t('inv_photo_hint')}
                    error={imageError}
                >
                    {(control) => (
                        <FileInput
                            {...control}
                            file={data.image_file}
                            onChange={(file) => setData('image_file', file)}
                        />
                    )}
                </Field>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-control p-4">
                    <Checkbox
                        checked={data.is_public}
                        onCheckedChange={(checked) =>
                            setData('is_public', checked === true)
                        }
                        aria-describedby="is-public-hint"
                        className="size-6 rounded-md border-control focus-visible:ring-ink"
                    />
                    <span>
                        <span className="block text-base font-semibold">
                            {t('inv_public_label')}
                        </span>
                        <span
                            id="is-public-hint"
                            className="block text-sm text-ink-soft"
                        >
                            {t('inv_public_hint')}
                        </span>
                    </span>
                </label>
            </div>
        </Modal>
    );
}
