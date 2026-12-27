import { router } from '@inertiajs/react';
import { Package, Pencil, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { InventoryFormModal } from '@/components/admin/inventory/InventoryFormModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { ListPage, ListTools } from '@/components/admin/ui/ListPage';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { ImageLightbox } from '@/components/ui/image-lightbox';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useLanguage } from '@/hooks/use-language';
import { useListQuery } from '@/hooks/use-list-query';
import { fill, formatRupiah } from '@/lib/utils';
import type { Sparepart } from '@/types/admin';
import type { ListFilters, Paginated } from '@/types/pagination';

/** Values of the sort menu, "column:direction"; the labels are inv_sort_*. */
const SORTS = [
    'name:asc',
    'name:desc',
    'stock:asc',
    'stock:desc',
    'price:asc',
    'price:desc',
    'category:asc',
    'category:desc',
    'id:desc',
    'id:asc',
];

export default function InventoryPage({
    spareparts,
    filters,
    stats,
}: {
    spareparts: Paginated<Sparepart>;
    filters: ListFilters;
    stats: { totalItems: number; lowStockItems: number; totalValue: number };
}) {
    const { t } = useLanguage();
    const {
        search,
        setSearch,
        sortConfig,
        setSortConfig,
        toggleSort,
        filter,
        setFilter,
        goToPage,
    } = useListQuery({
        path: '/admin/inventory',
        filters,
        only: ['spareparts', 'filters', 'stats'],
        defaults: { sort: 'name', dir: 'asc' },
    });

    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [editingPart, setEditingPart] = React.useState<Sparepart | null>(
        null,
    );

    const openForm = (part: Sparepart | null) => {
        setEditingPart(part);
        setIsFormOpen(true);
    };

    const deletePart = (part: Sparepart) => {
        const name = part.nama_sparepart;

        confirmAction({
            title: fill(t('ui_delete_title'), { name }),
            description: t('inv_delete_desc'),
            confirmLabel: t('ui_delete'),
            run: (finish) =>
                router.delete(`/admin/inventory/${part.id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        toast.success(fill(t('ui_deleted'), { name }));
                    },
                    onError: () => {
                        toast.error(fill(t('ui_delete_failed'), { name }));
                    },
                    onFinish: finish,
                }),
        });
    };

    const columns: Column<Sparepart>[] = [
        {
            key: 'name',
            header: t('inv_name'),
            sortKey: 'name',
            isTitle: true,
            cell: (part) => (
                <div className="flex items-center gap-3">
                    {part.image_url ? (
                        <ImageLightbox
                            src={part.image_url}
                            alt={part.nama_sparepart}
                        >
                            <img
                                src={part.image_url}
                                alt={part.nama_sparepart}
                                className="size-12 rounded-lg object-cover"
                            />
                        </ImageLightbox>
                    ) : (
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-soft">
                            <Package
                                aria-hidden="true"
                                className="size-5 text-ink-soft"
                            />
                        </span>
                    )}
                    <span className="min-w-0 font-bold">
                        {part.nama_sparepart}
                    </span>
                </div>
            ),
        },
        {
            key: 'id',
            header: t('dash_col_id'),
            sortKey: 'id',
            nowrap: true,
            cell: (part) => `SP-${part.id}`,
        },
        {
            key: 'category',
            header: t('inv_type'),
            sortKey: 'category',
            cell: (part) => part.tipe_sparepart,
        },
        {
            key: 'stock',
            header: t('inv_stock'),
            sortKey: 'stock',
            nowrap: true,
            cell: ({ stock_sparepart: stock }) =>
                stock <= 0 ? (
                    <StatusBadge tone="danger">
                        {t('dash_out_of_stock')}
                    </StatusBadge>
                ) : stock < 5 ? (
                    <StatusBadge tone="warning">
                        {t('dash_low_stock')}: {stock}
                    </StatusBadge>
                ) : (
                    <StatusBadge tone="success">
                        {t('dash_in_stock')}: {stock}
                    </StatusBadge>
                ),
        },
        {
            key: 'price',
            header: t('dash_col_price'),
            sortKey: 'price',
            nowrap: true,
            cell: (part) => (
                <span className="font-semibold">
                    {formatRupiah(part.harga_sparepart)}
                </span>
            ),
        },
        {
            key: 'public',
            header: t('inv_public'),
            cell: (part) =>
                part.is_public ? t('inv_public_yes') : t('inv_public_no'),
        },
    ];

    const actions = (part: Sparepart): RowAction[] => [
        {
            label: t('ui_edit'),
            icon: Pencil,
            primary: true,
            onSelect: () => openForm(part),
        },
        {
            label: t('ui_delete'),
            icon: Trash2,
            destructive: true,
            onSelect: () => deletePart(part),
        },
    ];

    return (
        <>
            <ListPage
                title={t('inv_title')}
                description={t('dash_inventory_desc')}
                action={{
                    label: t('dash_add_part'),
                    icon: Plus,
                    onClick: () => openForm(null),
                }}
                stats={[
                    [t('dash_total_items'), stats.totalItems],
                    [
                        t('dash_low_stock'),
                        fill(t('inv_items'), { count: stats.lowStockItems }),
                    ],
                    [t('dash_total_value'), formatRupiah(stats.totalValue)],
                ]}
            >
                <ListTools
                    search={search}
                    onSearch={setSearch}
                    searchLabel={t('inv_search')}
                    filter={{
                        value: filter || 'All',
                        onChange: setFilter,
                        options: [
                            ['All', t('dash_filter_all')],
                            ['Normal', t('inv_filter_normal')],
                            ['Low', t('dash_low_stock')],
                            ['Out of Stock', t('dash_out_of_stock')],
                        ],
                    }}
                    sort={{
                        config: sortConfig,
                        onChange: setSortConfig,
                        options: SORTS.map((value) => [
                            value,
                            t(`inv_sort_${value.replace(':', '_')}`),
                        ]),
                    }}
                />
                <DataList
                    rows={spareparts.data}
                    columns={columns}
                    actions={actions}
                    tableFrom="xl"
                    rowName={(part) => part.nama_sparepart}
                    sort={{ ...sortConfig, onToggle: toggleSort }}
                    empty={
                        filters.search || filters.filter
                            ? t('inv_not_found')
                            : t('inv_empty')
                    }
                    footer={
                        <PaginationBar
                            paginator={spareparts}
                            onPageChange={goToPage}
                        />
                    }
                />
            </ListPage>

            <InventoryFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                editingPart={editingPart}
            />
        </>
    );
}

InventoryPage.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/admin/dashboard',
        },
        {
            title: 'Inventory',
            href: '/admin/inventory',
        },
    ],
};
