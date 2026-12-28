import { useForm } from '@inertiajs/react';
import { format } from 'date-fns';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ChoiceGroup } from '@/components/admin/ui/ChoiceGroup';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import {
    Line,
    lineLabels,
    LineList,
    linesTotal,
    newLineKey,
    partLabels,
    PartLines,
    partsPayload,
} from '@/components/admin/ui/LineItems';
import type { PartLine } from '@/components/admin/ui/LineItems';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';
import { plainAmount } from '@/lib/money';
import { contactLabel, fill, formatRupiah } from '@/lib/utils';
import type {
    Mekanik,
    Mobil,
    Service,
    ServiceSparepart,
    Sparepart,
    User,
} from '@/types/admin';

interface ServiceFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingService: Service | null;
    mobils: Mobil[];
    mekaniks: Mekanik[];
    spareparts: Sparepart[];
    users: User[];
}

interface LabourLine {
    key: number;
    name: string;
    qty: string;
    price: string;
}

const STATUSES = ['antri', 'proses', 'selesai', 'batal'] as const;

const newLabourLine = (name = '', price = '', qty = '1'): LabourLine => ({
    key: newLineKey(),
    name,
    qty,
    price,
});

/**
 * The labour of a saved service. Old services have no labour rows, only the names in
 * tipe_service and one amount: the first line gets that amount.
 */
function labourOf(service: Service): LabourLine[] {
    if (service.jasas?.length) {
        return service.jasas.map((job) =>
            newLabourLine(
                job.nama_jasa,
                plainAmount(job.harga_jasa),
                String(job.jumlah ?? 1),
            ),
        );
    }

    const names = service.tipe_service
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean);

    return names.map((name, index) =>
        newLabourLine(
            name,
            index === 0 ? plainAmount(service.harga_service) : '0',
        ),
    );
}

/** The price on this service, which can differ from the price in the stock list. */
const priceOnBill = (part: ServiceSparepart) =>
    part.pivot?.harga_satuan ?? part.harga_sparepart;

const partsOf = (service: Service): PartLine[] =>
    (service.spareparts ?? []).map((part) => ({
        key: newLineKey(),
        id: String(part.id),
        qty: String(part.pivot?.jumlah ?? 1),
        price: plainAmount(priceOnBill(part)),
    }));

const valuesOf = (service: Service | null) => ({
    id_mobil: service ? String(service.id_mobil) : '',
    // 'new' or the id of a registered customer.
    id_pelanggan: 'new',
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    no_polisi: '',
    merk: '',
    tipe: '',
    warna: '',
    id_mekanik: service ? String(service.id_mekanik) : '',
    // The server may add a time, after a "T" or a space.
    tanggal_service: service
        ? service.tanggal_service.slice(0, 10)
        : format(new Date(), 'yyyy-MM-dd'),
    status_service: service?.status_service ?? 'antri',
    catatan: service?.catatan ?? '',
    jasas: service ? labourOf(service) : [newLabourLine()],
    spareparts: service ? partsOf(service) : [],
});

const EMPTY = valuesOf(null);

export function ServiceFormModal({
    isOpen,
    onClose,
    editingService,
    mobils,
    mekaniks,
    spareparts,
    users,
}: ServiceFormModalProps) {
    const { t } = useLanguage();
    const [carMode, setCarMode] = useState<'known' | 'new'>('known');
    /** The labour as it was opened, as text: tells whether someone changed it. */
    const openedLabour = useRef('');

    const {
        data,
        setData,
        setDefaults,
        setError,
        transform,
        post,
        put,
        processing,
        errors: formErrors,
        clearErrors,
        isDirty,
    } = useForm(EMPTY);

    // Also has the lines: `jasas.0.harga_jasa`.
    const errors: Partial<Record<string, string>> = formErrors;

    useFillForm(
        { clearErrors, setDefaults, setData },
        isOpen,
        editingService?.id,
        () => {
            const values = valuesOf(editingService);
            openedLabour.current = JSON.stringify(values.jasas);

            return values;
        },
    );

    // Start with a registered car again after closing.
    const [wasOpen, setWasOpen] = useState(isOpen);

    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        setCarMode('known');
    }

    const isNewCar = !editingService && carMode === 'new';
    const isNewCustomer = isNewCar && data.id_pelanggan === 'new';

    const updateLabour = (key: number, values: Partial<LabourLine>) =>
        setData(
            'jasas',
            // A copy of the line: the saved values share the objects, and isDirty compares with them.
            data.jasas.map((line) =>
                line.key === key ? { ...line, ...values } : line,
            ),
        );

    const handleSubmit = () => {
        // An old service without labour rows keeps its own text and amount until
        // someone changes the labour.
        const keepsOldLabour =
            editingService &&
            !editingService.jasas?.length &&
            JSON.stringify(data.jasas) === openedLabour.current;

        // The labour price has no decimals in the database. Only old amounts have them.
        const wrongLine = data.jasas.findIndex(({ price }) =>
            price.includes('.'),
        );

        if (!keepsOldLabour && wrongLine >= 0) {
            clearErrors();
            setError({
                [`jasas.${wrongLine}.harga_jasa`]: t('svc_labour_decimals'),
            } as never);

            return;
        }

        transform(({ jasas, spareparts: parts, ...values }) => ({
            ...values,
            // Not on screen, so it must not cause an error.
            ...(!isNewCustomer && {
                customer_name: '',
                customer_email: '',
                customer_phone: '',
            }),
            no_polisi: values.no_polisi.toUpperCase(),
            spareparts: partsPayload(parts),
            ...(keepsOldLabour
                ? {
                      tipe_service: editingService.tipe_service,
                      harga_service: Number(editingService.harga_service),
                      jasas: [],
                  }
                : {
                      tipe_service: jasas
                          .map(({ name }) => name.trim())
                          .filter(Boolean)
                          .join(', '),
                      harga_service: linesTotal(jasas),
                      jasas: jasas.map(({ name, qty, price }) => ({
                          nama_jasa: name,
                          jumlah: Number(qty),
                          harga_jasa: price === '' ? '' : Number(price),
                      })),
                  }),
        }));

        const options = {
            preserveScroll: true,
            onError: (received: Partial<Record<string, string>>) => {
                // The server means the names of the labour lines, which have their own message.
                if (!received.tipe_service?.endsWith('is required.')) {
                    return;
                }

                if (data.jasas.length > 0) {
                    clearErrors('tipe_service' as never);
                } else {
                    setError({
                        tipe_service: t('svc_labour_needed'),
                    } as never);
                }
            },
            onSuccess: () => {
                onClose();
                toast.success(
                    t(
                        editingService
                            ? 'dash_service_updated'
                            : 'dash_service_created',
                    ),
                );
            },
        };

        if (editingService) {
            put(`/admin/services/${editingService.id}`, options);
        } else {
            post(
                isNewCar ? '/admin/services/with-car' : '/admin/services',
                options,
            );
        }
    };

    const labels: Record<string, string> = {
        id_mobil: t('svc_car_pick'),
        id_pelanggan: t('dash_customer'),
        customer_name: t('cus_name'),
        customer_email: t('dash_email'),
        customer_phone: t('dash_phone_number'),
        no_polisi: t('car_plate'),
        merk: t('car_brand'),
        tipe: t('car_model_name'),
        warna: t('car_color'),
        id_mekanik: t('dash_mechanic'),
        tanggal_service: t('svc_date'),
        status_service: t('dash_status'),
        tipe_service: t('svc_labour'),
        jasas: t('svc_labour'),
        harga_service: t('dash_total'),
        catatan: t('dash_notes'),
        ...lineLabels(t, 'jasas', data.jasas.length, 'svc_labour_line', {
            nama_jasa: t('svc_labour_name'),
            jumlah: t('ui_line_qty'),
            harga_jasa: t('ui_line_price'),
        }),
        ...partLabels(t, 'spareparts', data.spareparts.length),
    };

    /** The saved car or mechanic, when the list for new work no longer has it. */
    const withSaved = (
        options: { value: string; label: string }[],
        savedId: number | undefined,
        label: string,
    ) =>
        savedId === undefined ||
        options.some(({ value }) => value === String(savedId))
            ? options
            : [{ value: String(savedId), label }, ...options];

    const carOptions = withSaved(
        mobils.map((car) => ({
            value: String(car.id),
            label: `${car.no_polisi} - ${[car.merk, car.model].filter(Boolean).join(' ')} - ${car.pelanggan?.nama_pelanggan ?? t('svc_customer_gone')}`,
        })),
        editingService?.id_mobil,
        t('svc_car_gone'),
    );

    // The server sends 'Unknown' when the mechanic's account is deleted.
    const savedMechanic = editingService?.mekanik?.nama_mekanik;
    const mechanicOptions = withSaved(
        mekaniks
            .filter(({ nama_mekanik }) => nama_mekanik !== 'Unknown')
            .map(({ id, nama_mekanik }) => ({
                value: String(id),
                label: nama_mekanik,
            })),
        editingService?.id_mekanik,
        savedMechanic && savedMechanic !== 'Unknown'
            ? savedMechanic
            : t('svc_mechanic_gone'),
    );

    const labour = linesTotal(data.jasas);
    const parts = linesTotal(data.spareparts);

    // The server adds up the lines again. Deleted parts and old data can make that
    // another total than the saved one.
    const savedTotal = Number(editingService?.total_service ?? 0);
    const openedTotal = editingService
        ? linesTotal(labourOf(editingService)) +
          linesTotal(partsOf(editingService))
        : 0;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={editingService ? t('svc_edit') : t('dash_new_service')}
            subtitle={editingService && `SRV-${editingService.id}`}
            maxWidthClassName="max-w-3xl"
            onSubmit={handleSubmit}
            processing={processing}
            summary={
                <>
                    <p className="flex flex-wrap items-baseline justify-between gap-x-3 sm:justify-start">
                        <span className="font-semibold">{t('dash_total')}</span>
                        <span className="text-xl font-bold wrap-anywhere">
                            {formatRupiah(labour + parts)}
                        </span>
                    </p>
                    {parts > 0 && (
                        <p className="text-sm text-ink-soft max-sm:hidden">
                            {t('svc_labour')} {formatRupiah(labour)} +{' '}
                            {t('svc_parts')} {formatRupiah(parts)}
                        </p>
                    )}
                </>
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

                <h3 className="text-lg font-bold">{t('svc_section_car')}</h3>

                {!editingService && (
                    <ChoiceGroup
                        label={t('svc_car_mode')}
                        value={carMode}
                        onChange={(mode) => {
                            clearErrors();
                            setCarMode(mode);
                        }}
                        options={[
                            ['known', t('svc_car_known')],
                            ['new', t('svc_car_new')],
                        ]}
                    />
                )}

                {isNewCar ? (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                            <Field
                                label={labels.no_polisi}
                                required
                                error={errors.no_polisi}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        value={data.no_polisi}
                                        onChange={(e) =>
                                            setData('no_polisi', e.target.value)
                                        }
                                        placeholder={t('car_plate_example')}
                                        autoComplete="off"
                                        autoCapitalize="characters"
                                        className={`${control.className} not-placeholder-shown:uppercase`}
                                    />
                                )}
                            </Field>
                            <Field
                                label={labels.merk}
                                required
                                error={errors.merk}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        value={data.merk}
                                        onChange={(e) =>
                                            setData('merk', e.target.value)
                                        }
                                        placeholder={t('car_brand_example')}
                                        autoComplete="off"
                                    />
                                )}
                            </Field>
                            <Field
                                label={labels.tipe}
                                required
                                error={errors.tipe}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        value={data.tipe}
                                        onChange={(e) =>
                                            setData('tipe', e.target.value)
                                        }
                                        placeholder={t('car_model_example')}
                                        autoComplete="off"
                                    />
                                )}
                            </Field>
                            <Field
                                label={labels.warna}
                                required={false}
                                error={errors.warna}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        value={data.warna}
                                        onChange={(e) =>
                                            setData('warna', e.target.value)
                                        }
                                        placeholder={t('car_color_example')}
                                        autoComplete="off"
                                    />
                                )}
                            </Field>
                        </div>

                        <ChoiceGroup
                            label={t('svc_owner_mode')}
                            value={isNewCustomer ? 'new' : 'known'}
                            onChange={(mode) => {
                                clearErrors();
                                setData(
                                    'id_pelanggan',
                                    mode === 'new' ? 'new' : '',
                                );
                            }}
                            options={[
                                ['new', t('car_owner_new')],
                                ['known', t('car_owner_known')],
                            ]}
                        />

                        {isNewCustomer ? (
                            <>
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
                                                setData(
                                                    'customer_name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder={t('placeholder_name')}
                                            autoComplete="off"
                                        />
                                    )}
                                </Field>
                                <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                                    <Field
                                        label={labels.customer_email}
                                        required
                                        error={errors.customer_email}
                                    >
                                        {(control) => (
                                            <Input
                                                {...control}
                                                type="email"
                                                value={data.customer_email}
                                                onChange={(e) =>
                                                    setData(
                                                        'customer_email',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t(
                                                    'placeholder_email',
                                                )}
                                                autoComplete="off"
                                            />
                                        )}
                                    </Field>
                                    <Field
                                        label={labels.customer_phone}
                                        required={false}
                                        error={errors.customer_phone}
                                    >
                                        {(control) => (
                                            <Input
                                                {...control}
                                                type="tel"
                                                value={data.customer_phone}
                                                onChange={(e) =>
                                                    setData(
                                                        'customer_phone',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t(
                                                    'ui_example_phone',
                                                )}
                                                autoComplete="off"
                                            />
                                        )}
                                    </Field>
                                </div>
                                <p className="text-sm text-ink-soft">
                                    {t('svc_customer_later')}
                                </p>
                            </>
                        ) : (
                            <Field
                                label={labels.id_pelanggan}
                                required
                                hint={t('car_owner_hint')}
                                error={errors.id_pelanggan}
                            >
                                {(control) => (
                                    <SearchableSelect
                                        {...control}
                                        value={data.id_pelanggan}
                                        // '' is a cleared field, never the choice 'new'.
                                        onChange={(id) =>
                                            setData('id_pelanggan', String(id))
                                        }
                                        options={users.map((user) => ({
                                            value: String(user.id),
                                            label: contactLabel(
                                                user.name,
                                                user.no_telp,
                                                user.email,
                                            ),
                                        }))}
                                    />
                                )}
                            </Field>
                        )}
                    </>
                ) : (
                    <Field
                        label={labels.id_mobil}
                        required
                        hint={t('svc_car_pick_hint')}
                        error={errors.id_mobil}
                    >
                        {(control) => (
                            <SearchableSelect
                                {...control}
                                value={data.id_mobil}
                                onChange={(id) =>
                                    setData('id_mobil', String(id))
                                }
                                options={carOptions}
                            />
                        )}
                    </Field>
                )}

                <h3 className="border-t border-line pt-5 text-lg font-bold">
                    {t('svc_section_work')}
                </h3>

                <Field
                    label={labels.id_mekanik}
                    required
                    error={errors.id_mekanik}
                >
                    {(control) => (
                        <SearchableSelect
                            {...control}
                            value={data.id_mekanik}
                            onChange={(id) => setData('id_mekanik', String(id))}
                            options={mechanicOptions}
                        />
                    )}
                </Field>

                <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                    <Field
                        label={labels.tanggal_service}
                        required
                        error={errors.tanggal_service}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                type="date"
                                value={data.tanggal_service}
                                onChange={(e) =>
                                    setData('tanggal_service', e.target.value)
                                }
                            />
                        )}
                    </Field>
                    <Field
                        label={labels.status_service}
                        required
                        error={errors.status_service}
                    >
                        {(control) => (
                            <select
                                {...control}
                                value={data.status_service}
                                onChange={(e) =>
                                    setData(
                                        'status_service',
                                        e.target
                                            .value as Service['status_service'],
                                    )
                                }
                            >
                                {STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {t(`svc_status_${status}`)}
                                    </option>
                                ))}
                            </select>
                        )}
                    </Field>
                </div>

                <LineList
                    title={t('svc_labour')}
                    hint={t('svc_labour_hint')}
                    error={errors.tipe_service ?? errors.jasas}
                    addLabel={t('svc_labour_add')}
                    onAdd={() =>
                        setData('jasas', [...data.jasas, newLabourLine()])
                    }
                >
                    {data.jasas.map((line, index) => (
                        <Line
                            key={line.key}
                            name={fill(t('svc_labour_line'), {
                                number: index + 1,
                            })}
                            line={line}
                            onChange={(values) =>
                                updateLabour(line.key, values)
                            }
                            onRemove={() => {
                                setData(
                                    'jasas',
                                    data.jasas.filter(
                                        ({ key }) => key !== line.key,
                                    ),
                                );
                                clearErrors();
                            }}
                            errors={{
                                name: errors[`jasas.${index}.nama_jasa`],
                                qty: errors[`jasas.${index}.jumlah`],
                                price: errors[`jasas.${index}.harga_jasa`],
                            }}
                            nameLabel={t('svc_labour_name')}
                        >
                            {(control) => (
                                <Input
                                    {...control}
                                    value={line.name}
                                    onChange={(e) =>
                                        updateLabour(line.key, {
                                            name: e.target.value,
                                        })
                                    }
                                    placeholder={t('svc_labour_example')}
                                    autoComplete="off"
                                />
                            )}
                        </Line>
                    ))}
                </LineList>

                <PartLines
                    lines={data.spareparts}
                    onChange={(lines) => setData('spareparts', lines)}
                    onRemove={() => clearErrors()}
                    parts={spareparts}
                    savedParts={(editingService?.spareparts ?? []).map(
                        (part) => ({
                            id: part.id,
                            nama_sparepart: part.nama_sparepart,
                            harga_sparepart: priceOnBill(part),
                        }),
                    )}
                    errors={errors}
                    field="spareparts"
                    title={t('svc_parts')}
                    hint={t('svc_parts_hint')}
                />

                <Field
                    label={labels.catatan}
                    required={false}
                    error={errors.catatan}
                >
                    {(control) => (
                        <textarea
                            {...control}
                            value={data.catatan}
                            onChange={(e) => setData('catatan', e.target.value)}
                        />
                    )}
                </Field>
            </div>
        </Modal>
    );
}
