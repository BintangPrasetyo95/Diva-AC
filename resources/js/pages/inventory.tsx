import { Head, router } from '@inertiajs/react';
import type { Variants } from 'framer-motion';
import { m, LazyMotion, domAnimation } from 'framer-motion';
import { Package, Pencil, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { InventoryFormModal } from '@/components/admin/inventory/InventoryFormModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { Field } from '@/components/admin/ui/Field';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { ImageLightbox } from '@/components/ui/image-lightbox';
import { Input } from '@/components/ui/input';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useLanguage } from '@/hooks/use-language';
import { useListQuery } from '@/hooks/use-list-query';
import { fill, formatRupiah } from '@/lib/utils';
import type { Sparepart } from '@/types/admin';
import type { ListFilters, Paginated } from '@/types/pagination';

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
            type: 'spring',
            stiffness: 100,
            damping: 12,
        },
    },
};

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

    const statCards = [
        [t('dash_total_items'), stats.totalItems],
        [
            t('dash_low_stock'),
            fill(t('inv_items'), { count: stats.lowStockItems }),
        ],
        [t('dash_total_value'), formatRupiah(stats.totalValue)],
    ];

    return (
        <LazyMotion features={domAnimation}>
            <Head title={t('dash_stat_stock')} />

            <m.div
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="@container flex flex-col gap-6 p-4 text-base text-ink sm:p-6 lg:p-8"
            >
                <m.div
                    variants={itemVariants}
                    className="flex flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:justify-between"
                >
                    <div>
                        <h1 className="text-2xl font-black tracking-tight uppercase sm:text-3xl">
                            {t('dash_stat_stock')}{' '}
                            <span className="text-red-600">
                                {t('dash_inventory')}
                            </span>
                        </h1>
                        <p className="text-ink-soft">
                            {t('dash_inventory_desc')}
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="brand"
                        size="touch"
                        onClick={() => openForm(null)}
                    >
                        <Plus aria-hidden="true" />
                        {t('dash_add_part')}
                    </Button>
                </m.div>

                <m.dl
                    variants={itemVariants}
                    className="grid gap-2 @2xl:grid-cols-3 @2xl:gap-4"
                >
                    {statCards.map(([label, value]) => (
                        <div
                            key={label}
                            className="flex flex-wrap items-baseline justify-between gap-x-4 rounded-2xl border border-line bg-panel px-5 py-2.5 @2xl:flex-col @2xl:py-4"
                        >
                            <dt className="text-ink-soft">{label}</dt>
                            <dd className="text-xl font-bold">{value}</dd>
                        </div>
                    ))}
                </m.dl>

                <m.div
                    variants={itemVariants}
                    className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-[1fr_16rem_18rem]"
                >
                    <Field
                        label={t('inv_search')}
                        className="@2xl:col-span-2 @5xl:col-span-1"
                    >
                        {(control) => (
                            <Input
                                {...control}
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                autoComplete="off"
                            />
                        )}
                    </Field>
                    <Field label={t('inv_filter')}>
                        {(control) => (
                            <select
                                {...control}
                                value={filter || 'All'}
                                onChange={(e) => setFilter(e.target.value)}
                            >
                                <option value="All">
                                    {t('dash_filter_all')}
                                </option>
                                <option value="Normal">
                                    {t('inv_filter_normal')}
                                </option>
                                <option value="Low">
                                    {t('dash_low_stock')}
                                </option>
                                <option value="Out of Stock">
                                    {t('dash_out_of_stock')}
                                </option>
                            </select>
                        )}
                    </Field>
                    <Field label={t('dash_sort')}>
                        {(control) => (
                            <select
                                {...control}
                                value={`${sortConfig.key}:${sortConfig.direction}`}
                                onChange={(e) => {
                                    const [key, direction] =
                                        e.target.value.split(':');
                                    setSortConfig({
                                        key,
                                        direction: direction as 'asc' | 'desc',
                                    });
                                }}
                            >
                                {SORTS.map((value) => (
                                    <option key={value} value={value}>
                                        {t(
                                            `inv_sort_${value.replace(':', '_')}`,
                                        )}
                                    </option>
                                ))}
                            </select>
                        )}
                    </Field>
                </m.div>

                <m.div variants={itemVariants}>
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
                </m.div>
            </m.div>

            <InventoryFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                editingPart={editingPart}
            />
        </LazyMotion>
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
