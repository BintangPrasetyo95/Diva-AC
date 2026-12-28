import { router } from '@inertiajs/react';
import React from 'react';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column } from '@/components/admin/ui/DataList';
import { Field } from '@/components/admin/ui/Field';
import { ListPage } from '@/components/admin/ui/ListPage';
import { Panel } from '@/components/admin/ui/Panel';
import { useLanguage } from '@/hooks/use-language';
import { fill, formatDate, formatRupiah } from '@/lib/utils';

interface Transaction {
    /** Services and sales are numbered separately: not unique without the type. */
    id: number;
    date: string;
    label: string;
    customer: string;
    amount: number;
    type: 'service' | 'sparepart';
}

interface MonthData {
    month: number;
    service: number;
    sparepart: number;
    total: number;
}

interface Props {
    transactions: Transaction[];
    serviceTotal: number;
    spareTotal: number;
    grandTotal: number;
    monthlyChart: MonthData[];
    currentYear: number;
    currentMonth: number;
    availableYears: number[];
}

/** Parts have stripes too, so that the bar can be read without its colours. */
const FILLS = {
    service: 'bg-red-600',
    sparepart:
        'bg-blue-600 bg-[repeating-linear-gradient(135deg,transparent_0_4px,rgb(255_255_255/0.45)_4px_6px)] dark:bg-blue-500',
};

export default function IncomePage({
    transactions,
    serviceTotal,
    spareTotal,
    grandTotal,
    monthlyChart,
    currentYear,
    currentMonth,
    availableYears,
}: Props) {
    const { t, language } = useLanguage();
    // The choice shows at once, before the server answers.
    const [choice, setChoice] = React.useState<{
        year: number;
        month: number;
    } | null>(null);
    const { year, month } = choice ?? {
        year: currentYear,
        month: currentMonth,
    };

    const monthName = (number: number) =>
        new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-GB', {
            month: 'long',
        }).format(new Date(2000, number - 1, 1));

    const show = (nextYear: number, nextMonth: number) => {
        const next = { year: nextYear, month: nextMonth };
        setChoice(next);
        router.get('/admin/income', next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            // Without an answer, the page still shows the old month. A newer choice stays.
            onFinish: () =>
                setChoice((latest) => (latest === next ? null : latest)),
        });
    };

    // The chart has one year, so January has no month before it.
    const previousTotal =
        monthlyChart.find((data) => data.month === currentMonth - 1)?.total ??
        0;
    const change =
        previousTotal > 0
            ? ((grandTotal - previousTotal) / previousTotal) * 100
            : null;

    const rows = transactions.map((transaction) => ({
        ...transaction,
        id: `${transaction.type}-${transaction.id}`,
        label:
            transaction.type === 'service'
                ? transaction.label
                : t('income_part_sale'),
    }));

    const columns: Column<(typeof rows)[number]>[] = [
        {
            key: 'label',
            header: t('income_col_desc'),
            isTitle: true,
            cell: ({ label }) => <span className="font-bold">{label}</span>,
        },
        {
            key: 'date',
            header: t('income_col_date'),
            nowrap: true,
            cell: ({ date }) => formatDate(date, language),
        },
        {
            key: 'customer',
            header: t('income_col_customer'),
            cell: ({ customer }) =>
                customer === '-' ? t('ui_not_filled') : customer,
        },
        {
            key: 'type',
            header: t('income_col_category'),
            nowrap: true,
            cell: ({ type }) => t(`category_${type}`),
        },
        {
            key: 'amount',
            header: t('income_col_amount'),
            nowrap: true,
            cell: ({ amount }) => (
                <span className="font-semibold">{formatRupiah(amount)}</span>
            ),
        },
    ];

    return (
        <ListPage
            title={t('income_title')}
            description={t('income_subtitle')}
            tools={
                <Field label={t('income_year')} className="sm:min-w-40">
                    {(control) => (
                        <select
                            {...control}
                            value={year}
                            onChange={(event) =>
                                show(Number(event.target.value), month)
                            }
                        >
                            {availableYears.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    )}
                </Field>
            }
            stats={[
                [
                    t('income_total'),
                    formatRupiah(grandTotal),
                    {
                        wide: true,
                        note:
                            change === null
                                ? undefined
                                : fill(
                                      t(
                                          change === 0
                                              ? 'income_same'
                                              : change < 0
                                                ? 'income_lower'
                                                : 'income_higher',
                                      ),
                                      {
                                          percent: Math.abs(
                                              change,
                                          ).toLocaleString(
                                              language === 'id'
                                                  ? 'id-ID'
                                                  : 'en-GB',
                                              { maximumFractionDigits: 1 },
                                          ),
                                          month: monthName(currentMonth - 1),
                                      },
                                  ),
                    },
                ],
                [
                    t('income_service'),
                    formatRupiah(serviceTotal),
                    { wide: true },
                ],
                [t('income_parts'), formatRupiah(spareTotal), { wide: true }],
                [
                    t('income_transactions_count'),
                    transactions.length,
                    { wide: true },
                ],
            ]}
        >
            <Panel
                title={`${t('income_per_month')} ${currentYear}`}
                description={t('income_month_hint')}
                aside={
                    <ul className="flex flex-wrap gap-x-4 gap-y-1">
                        {(['service', 'sparepart'] as const).map((type) => (
                            <li key={type} className="flex items-center gap-2">
                                <span
                                    aria-hidden="true"
                                    className={`size-4 rounded-sm ${FILLS[type]}`}
                                />
                                {t(`category_${type}`)}
                            </li>
                        ))}
                    </ul>
                }
            >
                <MonthChart
                    data={monthlyChart}
                    selected={month}
                    onSelect={(next) => show(year, next)}
                    monthName={monthName}
                />
            </Panel>

            <Panel
                plain
                title={`${t('income_transactions_title')} ${monthName(currentMonth)} ${currentYear}`}
            >
                <DataList
                    rows={rows}
                    columns={columns}
                    rowName={({ label }) => label}
                    tableFrom="md"
                    empty={t('income_empty')}
                    footer={
                        rows.length > 0 && (
                            <p className="flex flex-wrap justify-between gap-x-4 border-t border-line px-4 py-4 text-lg font-bold">
                                <span>{t('income_col_total')}</span>
                                <span>{formatRupiah(grandTotal)}</span>
                            </p>
                        )
                    }
                />
            </Panel>
        </ListPage>
    );
}

/** One row per month: name, bar and amount. Each row is the button of that month. */
function MonthChart({
    data,
    selected,
    onSelect,
    monthName,
}: {
    data: MonthData[];
    selected: number;
    onSelect: (month: number) => void;
    monthName: (month: number) => string;
}) {
    const { t } = useLanguage();
    const max = Math.max(...data.map(({ total }) => total), 1);

    return (
        <ol className="grid gap-2 @5xl:grid-flow-col @5xl:grid-cols-2 @5xl:grid-rows-6 @5xl:gap-x-6">
            {data.map(({ month, service, sparepart, total }) => {
                const parts = `${t('category_service')} ${formatRupiah(service)}, ${t('category_sparepart')} ${formatRupiah(sparepart)}`;

                return (
                    <li key={month}>
                        <button
                            type="button"
                            aria-pressed={month === selected}
                            aria-label={`${monthName(month)}: ${formatRupiah(total)}. ${parts}`}
                            title={parts}
                            onClick={() => onSelect(month)}
                            className="flex min-h-12 w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-line px-3 py-2 text-left outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-panel aria-pressed:border-ink aria-pressed:bg-soft aria-pressed:font-bold aria-pressed:ring-1 aria-pressed:ring-ink"
                        >
                            <span className="w-24">{monthName(month)}</span>
                            <span className="ml-auto text-right whitespace-nowrap sm:order-last sm:w-36">
                                {formatRupiah(total)}
                            </span>
                            <span className="h-3 basis-full sm:flex-1 sm:basis-0">
                                {total > 0 && (
                                    <span
                                        className="flex h-full min-w-1 gap-0.5 overflow-hidden rounded-r"
                                        style={{
                                            width: `${(total / max) * 100}%`,
                                        }}
                                    >
                                        {service > 0 && (
                                            <span
                                                className={FILLS.service}
                                                style={{
                                                    flex: service / total,
                                                }}
                                            />
                                        )}
                                        {sparepart > 0 && (
                                            <span
                                                className={FILLS.sparepart}
                                                style={{
                                                    flex: sparepart / total,
                                                }}
                                            />
                                        )}
                                    </span>
                                )}
                            </span>
                        </button>
                    </li>
                );
            })}
        </ol>
    );
}

IncomePage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Laporan Pendapatan', href: '/admin/income' },
    ],
};
