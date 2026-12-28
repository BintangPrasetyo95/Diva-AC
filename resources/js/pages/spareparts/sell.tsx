import { router } from '@inertiajs/react';
import { CircleCheck, CircleX, FileText, Pencil } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { OrderEditModal } from '@/components/admin/spareparts/OrderEditModal';
import { OrderViewModal } from '@/components/admin/spareparts/OrderViewModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { ListPage, ListTools } from '@/components/admin/ui/ListPage';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useLanguage } from '@/hooks/use-language';
import { useListQuery } from '@/hooks/use-list-query';
import { invoiceActions } from '@/lib/invoice-actions';
import { fill, formatDate, formatRupiah } from '@/lib/utils';
import type { ListFilters, Paginated } from '@/types/pagination';
import type { FlashToast } from '@/types/ui';

interface OrderItem {
    id_sparepart: number;
    nama_sparepart: string;
    jumlah: number;
    harga_satuan: string;
}

interface Sparepart {
    id: number;
    nama_sparepart: string;
    harga_sparepart: string;
    stock_sparepart: number;
}

interface Order {
    id: number;
    customer_name: string;
    customer_phone: string;
    address: string;
    tanggal_penjualan: string;
    total_harga: string;
    status: string;
    created_at: string;
    items: OrderItem[];
}

/** The invoice template reads the lines the way the invoice page gets them: as parts with a pivot. */
const toInvoiceData = (order: Order) => ({
    ...order,
    spareparts: order.items.map(({ nama_sparepart, jumlah, harga_satuan }) => ({
        nama_sparepart,
        pivot: { jumlah, harga_satuan },
    })),
});

interface Props {
    orders: Paginated<Order>;
    filters: ListFilters;
    spareparts: Sparepart[];
}

const LIST_ONLY = ['orders', 'filters'];
const LIST_DEFAULTS = { sort: 'date', dir: 'desc' } as const;

/** Values of the sort menu, "column:direction"; the labels are sort_*. */
const SORTS = [
    'date:desc',
    'date:asc',
    'customer:asc',
    'customer:desc',
    'total:desc',
    'total:asc',
];

export default function SparepartSellPage({
    orders,
    filters,
    spareparts = [],
}: Props) {
    const { t, language } = useLanguage();
    const {
        search,
        setSearch,
        sortConfig,
        setSortConfig,
        toggleSort,
        filter,
        setFilter,
        dates,
        reset,
        goToPage,
    } = useListQuery({
        path: '/admin/spareparts/sell',
        filters,
        only: LIST_ONLY,
        defaults: LIST_DEFAULTS,
    });

    const [viewOrder, setViewOrder] = useState<Order | null>(null);
    const [editOrder, setEditOrder] = useState<Order | null>(null);

    /** The server sends '-' for an empty name, phone or address. */
    const filled = (value: string) =>
        value && value !== '-' ? value : t('ui_not_filled');

    /** Asks first, then verifies or cancels the order. */
    const decide = (order: Order, action: 'verify' | 'cancel') => {
        const { id } = order;
        const isCancel = action === 'cancel';

        confirmAction({
            title: fill(t(`sell_${action}_title`), {
                id,
                name: filled(order.customer_name),
            }),
            description: fill(t(`sell_${action}_desc`), {
                total: formatRupiah(order.total_harga),
            }),
            confirmLabel: t(isCancel ? 'sell_cancel_order' : 'sell_verify'),
            // "Batal" beside "Batalkan pesanan" would be confusing.
            cancelLabel: isCancel ? t('sell_cancel_keep') : undefined,
            run: (finish) =>
                router.patch(
                    `/admin/spareparts/sell/${id}/${action}`,
                    {},
                    {
                        preserveScroll: true,
                        onSuccess: (page) => {
                            const refusal = page.flash?.toast as
                                | FlashToast
                                | undefined;

                            // A refusal (stock too low) shows its own message.
                            if (refusal?.type !== 'error') {
                                toast.success(
                                    fill(t(`sell_${action}_done`), { id }),
                                );
                            }
                        },
                        onError: () => {
                            toast.error(
                                fill(t(`sell_${action}_failed`), { id }),
                            );
                        },
                        onFinish: finish,
                    },
                ),
        });
    };

    const columns: Column<Order>[] = [
        {
            key: 'customer',
            header: t('sell_col_customer'),
            sortKey: 'customer',
            isTitle: true,
            cell: (order) => (
                <>
                    <span className="font-bold">
                        {filled(order.customer_name)}
                    </span>
                    <span className="block text-base font-normal text-ink-soft">
                        {order.customer_phone === '-'
                            ? t('cus_phone_empty')
                            : order.customer_phone}
                    </span>
                    <span className="block text-base font-normal text-ink-soft">
                        #{order.id} &middot;{' '}
                        {formatDate(order.created_at, language, true)}
                    </span>
                </>
            ),
        },
        {
            key: 'items',
            header: t('sell_col_items'),
            stack: true,
            cell: ({ items }) =>
                items.length > 0 ? (
                    <ul className="flex min-w-40 flex-col gap-1">
                        {items.map((item) => (
                            <li key={item.id_sparepart}>
                                <span className="font-semibold">
                                    {item.jumlah} ×
                                </span>{' '}
                                {item.nama_sparepart}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <span className="text-ink-soft">{t('sell_no_items')}</span>
                ),
        },
        {
            key: 'total',
            header: t('sell_col_total'),
            sortKey: 'total',
            nowrap: true,
            cell: (order) => (
                <span className="font-semibold">
                    {formatRupiah(order.total_harga)}
                </span>
            ),
        },
        {
            key: 'status',
            header: t('sell_col_status'),
            nowrap: true,
            cell: ({ status }) =>
                status === 'selesai' ? (
                    <StatusBadge tone="success">
                        {t('sell_status_selesai')}
                    </StatusBadge>
                ) : status === 'batal' ? (
                    <StatusBadge tone="neutral">
                        {t('svc_status_batal')}
                    </StatusBadge>
                ) : (
                    <StatusBadge tone="warning">
                        {t('sell_status_pending')}
                    </StatusBadge>
                ),
        },
    ];

    const actions = (order: Order): RowAction[] => {
        const isPending = order.status === 'pending';

        return [
            ...(isPending
                ? [
                      {
                          label: t('sell_verify'),
                          icon: CircleCheck,
                          primary: true,
                          onSelect: () => decide(order, 'verify'),
                      },
                  ]
                : []),
            {
                label: t('ui_detail'),
                icon: FileText,
                primary: true,
                onSelect: () => setViewOrder(order),
            },
            ...(isPending
                ? [
                      {
                          label: t('ui_edit'),
                          icon: Pencil,
                          onSelect: () => setEditOrder(order),
                      },
                  ]
                : []),
            ...invoiceActions('sparepart', toInvoiceData(order), t),
            ...(isPending
                ? [
                      {
                          label: t('sell_cancel_order'),
                          icon: CircleX,
                          destructive: true,
                          onSelect: () => decide(order, 'cancel'),
                      },
                  ]
                : []),
        ];
    };

    return (
        <>
            <ListPage title={t('sell_title')} description={t('sell_desc')}>
                <ListTools
                    search={search}
                    onSearch={setSearch}
                    searchLabel={t('sell_search')}
                    filter={{
                        value: filter || 'All',
                        onChange: setFilter,
                        options: [
                            ['All', t('dash_filter_all')],
                            ['pending', t('sell_status_pending')],
                            ['selesai', t('sell_status_selesai')],
                            ['batal', t('svc_status_batal')],
                        ],
                    }}
                    dates={dates}
                    onReset={reset}
                    sort={{
                        config: sortConfig,
                        onChange: setSortConfig,
                        options: SORTS.map((value) => [
                            value,
                            t(`sort_${value.replace(':', '_')}`),
                        ]),
                    }}
                />
                <DataList
                    rows={orders.data}
                    sort={{ ...sortConfig, onToggle: toggleSort }}
                    columns={columns}
                    actions={actions}
                    tableFrom="xl"
                    rowName={(order) =>
                        fill(t('sell_order_name'), {
                            id: order.id,
                            name: filled(order.customer_name),
                        })
                    }
                    empty={t(
                        filters.search ||
                            filters.filter ||
                            filters.from ||
                            filters.to
                            ? 'sell_not_found'
                            : 'sell_empty',
                    )}
                    footer={
                        <PaginationBar
                            paginator={orders}
                            onPageChange={goToPage}
                        />
                    }
                />
            </ListPage>

            <OrderViewModal
                isOpen={!!viewOrder}
                onClose={() => setViewOrder(null)}
                order={viewOrder}
            />
            <OrderEditModal
                isOpen={!!editOrder}
                onClose={() => setEditOrder(null)}
                order={editOrder}
                spareparts={spareparts}
            />
        </>
    );
}

SparepartSellPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Inventory', href: '/admin/inventory' },
        { title: 'Sparepart Orders', href: '/admin/spareparts/sell' },
    ],
};
