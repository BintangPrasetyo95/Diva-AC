import { router } from '@inertiajs/react';
import React from 'react';
import {
    describeIncome,
    highestTotal,
    INCOME_ROW,
    IncomeLegend,
    IncomeRow,
} from '@/components/admin/IncomeBars';
import type { IncomeMonth } from '@/components/admin/IncomeBars';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column } from '@/components/admin/ui/DataList';
import { Field } from '@/components/admin/ui/Field';
import { ListPage, ListTools } from '@/components/admin/ui/ListPage';
import { Panel } from '@/components/admin/ui/Panel';
import { useLanguage } from '@/hooks/use-language';
import { fill, formatDate, formatRupiah, matchesSearch } from '@/lib/utils';

interface Transaction {
    /** Services and sales are numbered separately: not unique without the type. */
    id: number;
    date: string;
    label: string;
    customer: string;
    amount: number;
    type: 'service' | 'sparepart';
}

/** All transactions of the month are on the page, so it sorts and filters them itself. */
const compare = {
    date: (a: Transaction, b: Transaction) => a.date.localeCompare(b.date),
    customer: (a: Transaction, b: Transaction) =>
        a.customer.localeCompare(b.customer, 'id'),
    amount: (a: Transaction, b: Transaction) => a.amount - b.amount,
};

interface Props {
    transactions: Transaction[];
    serviceTotal: number;
    spareTotal: number;
    grandTotal: number;
    monthlyChart: IncomeMonth[];
    currentYear: number;
    currentMonth: number;
    availableYears: number[];
}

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
    const [search, setSearch] = React.useState('');
    const [type, setType] = React.useState('All');
    const [sort, setSort] = React.useState<{
        key: string;
        direction: 'asc' | 'desc';
    }>({ key: 'date', direction: 'desc' });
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

    const labelOf = (transaction: Transaction) =>
        transaction.type === 'service'
            ? transaction.label
            : t('income_part_sale');

    const direction = sort.direction === 'asc' ? 1 : -1;
    const shown = transactions
        .filter(
            (transaction) =>
                (type === 'All' || transaction.type === type) &&
                matchesSearch(search, [
                    labelOf(transaction),
                    transaction.customer,
                ]),
        )
        .sort(
            (a, b) =>
                direction * compare[sort.key as keyof typeof compare](a, b),
        );
    const shownTotal = shown.reduce((sum, { amount }) => sum + amount, 0);

    const rows = shown.map((transaction) => ({
        ...transaction,
        id: `${transaction.type}-${transaction.id}`,
        label: labelOf(transaction),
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
            sortKey: 'date',
            nowrap: true,
            cell: ({ date }) => formatDate(date, language),
        },
        {
            key: 'customer',
            header: t('income_col_customer'),
            sortKey: 'customer',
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
            sortKey: 'amount',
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
                aside={<IncomeLegend />}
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
                {transactions.length > 0 && (
                    <ListTools
                        search={search}
                        onSearch={setSearch}
                        searchLabel={t('income_search')}
                        onReset={() => {
                            setSearch('');
                            setType('All');
                        }}
                        filter={{
                            value: type,
                            onChange: setType,
                            options: [
                                ['All', t('dash_filter_all')],
                                ['service', t('category_service')],
                                ['sparepart', t('category_sparepart')],
                            ],
                        }}
                        sort={{
                            config: sort,
                            onChange: setSort,
                            options: [
                                ['date:desc', t('sort_date_desc')],
                                ['date:asc', t('sort_date_asc')],
                                ['amount:desc', t('sort_amount_desc')],
                                ['amount:asc', t('sort_amount_asc')],
                                ['customer:asc', t('sort_customer_asc')],
                                ['customer:desc', t('sort_customer_desc')],
                            ],
                        }}
                    />
                )}
                <DataList
                    rows={rows}
                    columns={columns}
                    rowName={({ label }) => label}
                    tableFrom="md"
                    sort={{
                        ...sort,
                        onToggle: (key) =>
                            setSort({
                                key,
                                direction:
                                    key === sort.key && sort.direction === 'asc'
                                        ? 'desc'
                                        : 'asc',
                            }),
                    }}
                    empty={t(
                        transactions.length > 0
                            ? 'income_empty_filter'
                            : 'income_empty',
                    )}
                    footer={
                        rows.length > 0 && (
                            <p className="flex flex-wrap justify-between gap-x-4 border-t border-line px-4 py-4 text-lg font-bold">
                                <span>
                                    {t(
                                        shown.length < transactions.length
                                            ? 'income_shown_total'
                                            : 'income_col_total',
                                    )}
                                </span>
                                <span>{formatRupiah(shownTotal)}</span>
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
    data: IncomeMonth[];
    selected: number;
    onSelect: (month: number) => void;
    monthName: (month: number) => string;
}) {
    const { t } = useLanguage();
    const max = highestTotal(data);

    return (
        <ol className="grid gap-2 @5xl:grid-flow-col @5xl:grid-cols-2 @5xl:grid-rows-6 @5xl:gap-x-6">
            {data.map((item) => {
                const { month } = item;
                const text = describeIncome(item, monthName(month), t);

                return (
                    <li key={month}>
                        <button
                            type="button"
                            aria-pressed={month === selected}
                            aria-label={text}
                            title={text}
                            onClick={() => onSelect(month)}
                            className={`${INCOME_ROW} cursor-pointer aria-pressed:border-ink aria-pressed:bg-soft aria-pressed:font-bold aria-pressed:ring-1 aria-pressed:ring-ink`}
                        >
                            <IncomeRow
                                name={monthName(month)}
                                data={item}
                                max={max}
                            />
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
