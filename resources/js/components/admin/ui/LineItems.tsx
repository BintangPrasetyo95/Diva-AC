import { Plus, Trash2 } from 'lucide-react';
import React from 'react';
import { Field, FieldError } from '@/components/admin/ui/Field';
import type { FieldControl } from '@/components/admin/ui/Field';
import { MoneyInput } from '@/components/admin/ui/MoneyInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useLanguage } from '@/hooks/use-language';
import { plainAmount } from '@/lib/money';
import { cn, fill, formatRupiah } from '@/lib/utils';
import type { Sparepart } from '@/types/admin';

let lastKey = 0;

/** Identifies a line while it is edited. Never send it: `id` is the part. */
export const newLineKey = () => ++lastKey;

/** A part on a bill, as the form edits it. */
export interface PartLine {
    key: number;
    id: string;
    qty: string;
    price: string;
}

export const newPartLine = (): PartLine => ({
    key: newLineKey(),
    id: '',
    qty: '1',
    price: '',
});

export const linesTotal = (lines: { qty: string; price: string }[]) =>
    lines.reduce((sum, { qty, price }) => sum + Number(qty) * Number(price), 0);

/**
 * What the server expects. An empty price stays empty, so that it asks for one. Not
 * without a part: that is what is missing then, and choosing it fills the price.
 */
export const partsPayload = (lines: PartLine[]) =>
    lines.map(({ id, qty, price }) => ({
        id: id === '' ? '' : Number(id),
        jumlah: Number(qty),
        harga_satuan: price === '' && id !== '' ? '' : Number(price),
    }));

interface LineListProps {
    title: string;
    hint?: string;
    /** A problem with the list itself, such as no lines at all. */
    error?: string;
    addLabel: string;
    onAdd: () => void;
    children: React.ReactNode;
}

/** Heading, the lines and the button that adds one. */
export function LineList({
    title,
    hint,
    error,
    addLabel,
    onAdd,
    children,
}: LineListProps) {
    const add = (event: React.MouseEvent<HTMLElement>) => {
        const list = event.currentTarget.closest('[data-line-list]');
        onAdd();
        requestAnimationFrame(() =>
            list
                ?.querySelector<HTMLElement>('ol > li:last-child input')
                ?.focus(),
        );
    };

    return (
        <section data-line-list className="space-y-3">
            <div>
                <h4 className="text-base font-bold">{title}</h4>
                {hint && <p className="text-sm text-ink-soft">{hint}</p>}
            </div>
            {error && <FieldError>{error}</FieldError>}
            <ol className="space-y-3 empty:hidden">{children}</ol>
            <Button
                type="button"
                variant="quiet"
                size="touch"
                data-line-add
                onClick={add}
                className="w-full sm:w-auto"
            >
                <Plus aria-hidden="true" />
                {addLabel}
            </Button>
        </section>
    );
}

interface LineProps {
    /** "Jasa 1": also used in the messages of ErrorSummary. */
    name: string;
    onRemove: () => void;
    line: { qty: string; price: string };
    onChange: (values: { qty?: string; price?: string }) => void;
    errors: { name?: string; qty?: string; price?: string };
    nameLabel: string;
    children: (control: FieldControl) => React.ReactNode;
    /** The price cannot be changed here. */
    fixedPrice?: boolean;
}

/** One line: name, quantity, price and subtotal. Fits a 320px phone. */
export function Line({
    name,
    onRemove,
    line,
    onChange,
    errors,
    nameLabel,
    children,
    fixedPrice = false,
}: LineProps) {
    const { t } = useLanguage();

    const besideQty = errors.qty ? 'col-span-2 md:col-span-1' : undefined;

    const remove = (event: React.MouseEvent<HTMLElement>) => {
        const list = event.currentTarget.closest('[data-line-list]');
        onRemove();
        // This button is gone: keep keyboard users near the lines.
        requestAnimationFrame(() =>
            list?.querySelector<HTMLElement>('[data-line-add]')?.focus(),
        );
    };

    return (
        <li className="rounded-2xl border border-control p-3 sm:p-4">
            <div className="mb-2 flex items-center justify-between gap-3">
                <span className="font-semibold">{name}</span>
                <Button
                    type="button"
                    variant="ghost"
                    size="touch"
                    onClick={remove}
                    aria-label={`${t('ui_delete')} ${name}`}
                    className="px-3 text-danger hover:bg-soft hover:text-danger dark:hover:bg-soft"
                >
                    <Trash2 aria-hidden="true" />
                    {t('ui_delete')}
                </Button>
            </div>
            <div
                className={cn(
                    'grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_5.5rem_12rem]',
                    // A message does not fit in the narrow column.
                    errors.qty && 'md:grid-cols-[minmax(0,1fr)_11rem_12rem]',
                )}
            >
                <Field
                    label={nameLabel}
                    required
                    error={errors.name}
                    className="col-span-2 md:col-span-1"
                >
                    {(control) => children(control)}
                </Field>
                <Field
                    label={t('ui_line_qty')}
                    required
                    error={errors.qty}
                    className={besideQty}
                >
                    {(control) => (
                        <Input
                            {...control}
                            inputMode="numeric"
                            maxLength={4}
                            autoComplete="off"
                            value={line.qty}
                            onChange={(e) =>
                                onChange({
                                    qty: e.target.value.replace(/\D/g, ''),
                                })
                            }
                        />
                    )}
                </Field>
                {fixedPrice ? (
                    <div
                        className={cn(
                            'flex min-w-0 flex-col gap-1.5',
                            besideQty,
                        )}
                    >
                        <span className="font-semibold">
                            {t('ui_line_price')}
                        </span>
                        <span className="mt-auto flex min-h-12 items-center">
                            {formatRupiah(line.price)}
                        </span>
                    </div>
                ) : (
                    <Field
                        label={t('ui_line_price')}
                        required
                        error={errors.price}
                        className={besideQty}
                    >
                        {(control) => (
                            <MoneyInput
                                {...control}
                                value={line.price}
                                onChange={(price) => onChange({ price })}
                            />
                        )}
                    </Field>
                )}
            </div>
            <p className="mt-3 flex flex-wrap justify-between gap-x-3 border-t border-line pt-2">
                <span className="text-ink-soft">{t('ui_line_total')}</span>
                <span className="font-bold">
                    {formatRupiah(Number(line.qty) * Number(line.price))}
                </span>
            </p>
        </li>
    );
}

interface PartLinesProps {
    lines: PartLine[];
    onChange: (lines: PartLine[]) => void;
    /** Called when a line is removed: the line numbers in the errors are wrong now. */
    onRemove: () => void;
    parts: Pick<Sparepart, 'id' | 'nama_sparepart' | 'harga_sparepart'>[];
    /** Parts already on the bill, with their price there. `parts` misses those out of stock. */
    savedParts: Pick<Sparepart, 'id' | 'nama_sparepart' | 'harga_sparepart'>[];
    errors: Partial<Record<string, string>>;
    /** Name of the list on the server: `spareparts.0.jumlah`. */
    field: 'spareparts' | 'items';
    title: string;
    hint?: string;
    fixedPrice?: boolean;
}

/** The parts on a service or an order. */
export function PartLines({
    lines,
    onChange,
    onRemove,
    parts,
    savedParts,
    errors,
    field,
    title,
    hint,
    fixedPrice,
}: PartLinesProps) {
    const { t } = useLanguage();
    const allParts = [
        ...savedParts.filter(
            (saved) => !parts.some((part) => part.id === saved.id),
        ),
        ...parts,
    ];
    const options = allParts.map((part) => ({
        value: String(part.id),
        label: part.nama_sparepart,
    }));

    // A copy of the line: the saved values share the objects, and isDirty compares with them.
    const update = (key: number, values: Partial<PartLine>) =>
        onChange(
            lines.map((line) =>
                line.key === key ? { ...line, ...values } : line,
            ),
        );

    const pick = (line: PartLine, id: string) => {
        if (id === line.id) {
            return;
        }

        const part = allParts.find((option) => String(option.id) === id);

        update(line.key, {
            id,
            price: part ? plainAmount(part.harga_sparepart) : line.price,
        });
    };

    return (
        <LineList
            title={title}
            hint={hint}
            error={errors[field]}
            addLabel={t('svc_part_add')}
            onAdd={() => onChange([...lines, newPartLine()])}
        >
            {lines.map((line, index) => (
                <Line
                    key={line.key}
                    name={fill(t('svc_part_line'), { number: index + 1 })}
                    line={line}
                    onChange={(values) => update(line.key, values)}
                    onRemove={() => {
                        onChange(lines.filter(({ key }) => key !== line.key));
                        onRemove();
                    }}
                    errors={{
                        name: errors[`${field}.${index}.id`],
                        qty: errors[`${field}.${index}.jumlah`],
                        price: errors[`${field}.${index}.harga_satuan`],
                    }}
                    nameLabel={t('svc_part_pick')}
                    fixedPrice={fixedPrice}
                >
                    {(control) => (
                        <SearchableSelect
                            {...control}
                            value={line.id}
                            onChange={(id) => pick(line, String(id))}
                            options={options}
                        />
                    )}
                </Line>
            ))}
        </LineList>
    );
}

/** Labels of the lines for ErrorSummary: "Jasa 1, Harga satuan". */
export function lineLabels(
    t: (key: string) => string,
    field: string,
    count: number,
    lineKey: string,
    fields: Record<string, string>,
): Record<string, string> {
    return Object.fromEntries(
        Array.from({ length: count }).flatMap((_, index) =>
            Object.entries(fields).map(([name, label]) => [
                `${field}.${index}.${name}`,
                fill(t('ui_line_field'), {
                    line: fill(t(lineKey), { number: index + 1 }),
                    field: label,
                }),
            ]),
        ),
    );
}

export const partLabels = (
    t: (key: string) => string,
    field: 'spareparts' | 'items',
    count: number,
) => ({
    [field]: t('svc_parts'),
    ...lineLabels(t, field, count, 'svc_part_line', {
        id: t('svc_part_pick'),
        jumlah: t('ui_line_qty'),
        harga_satuan: t('ui_line_price'),
    }),
});
