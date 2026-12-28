import React from 'react';
import { Field } from '@/components/admin/ui/Field';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';
import type { Mobil } from '@/types/admin';

export const EMPTY_CAR = {
    merk: '',
    model: '',
    no_polisi: '',
    tahun: '',
    warna: '',
    keterangan: '',
};

type CarData = typeof EMPTY_CAR;

export const carValues = (car: Mobil): CarData => ({
    merk: car.merk,
    model: car.model ?? '',
    no_polisi: car.no_polisi,
    tahun: car.tahun ? String(car.tahun) : '',
    warna: car.warna ?? '',
    keterangan: car.keterangan ?? '',
});

/** For useForm().transform: the plate is shown in capitals, so save it that way. */
export const withCapitalPlate = <T extends { no_polisi: string }>(
    data: T,
): T => ({ ...data, no_polisi: data.no_polisi.toUpperCase() });

export const carLabels = (t: (key: string) => string) => ({
    merk: t('car_brand'),
    model: t('car_model_name'),
    no_polisi: t('car_plate'),
    tahun: t('car_year'),
    warna: t('car_color'),
    keterangan: t('dash_notes'),
});

const EXAMPLES = {
    merk: 'car_brand_example',
    model: 'car_model_example',
    no_polisi: 'car_plate_example',
    tahun: 'car_year_example',
    warna: 'car_color_example',
} as const;

interface CarFieldsProps {
    data: CarData;
    errors: Partial<Record<keyof CarData, string>>;
    onChange: (field: keyof CarData, value: string) => void;
}

/** The fields of a car, the same in every form. */
export function CarFields({ data, errors, onChange }: CarFieldsProps) {
    const { t } = useLanguage();
    const labels = carLabels(t);

    const textField = (field: keyof typeof EXAMPLES, required: boolean) => (
        <Field label={labels[field]} required={required} error={errors[field]}>
            {(control) => (
                <Input
                    {...control}
                    value={data[field]}
                    onChange={(e) => onChange(field, e.target.value)}
                    placeholder={t(EXAMPLES[field])}
                    autoComplete="off"
                    {...(field === 'tahun' && {
                        inputMode: 'numeric',
                        maxLength: 4,
                    })}
                    {...(field === 'no_polisi' && {
                        autoCapitalize: 'characters',
                        className: `${control.className} not-placeholder-shown:uppercase`,
                    })}
                />
            )}
        </Field>
    );

    return (
        <>
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                {textField('no_polisi', true)}
                {textField('merk', true)}
                {textField('model', false)}
                {textField('tahun', false)}
                {textField('warna', false)}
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
                        onChange={(e) => onChange('keterangan', e.target.value)}
                    />
                )}
            </Field>
        </>
    );
}
