import { router } from '@inertiajs/react';
import { Banknote, FileText, Pencil, Plus, Trash2, Undo2 } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { ServiceFormModal } from '@/components/admin/services/ServiceFormModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { ListPage, ListTools } from '@/components/admin/ui/ListPage';
import { ServiceStatusBadge } from '@/components/admin/ui/ServiceStatusBadge';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useLanguage } from '@/hooks/use-language';
import { useListQuery } from '@/hooks/use-list-query';
import { invoiceActions } from '@/lib/invoice-actions';
import { fill, formatDate, formatRupiah } from '@/lib/utils';
import type { Mekanik, Mobil, Service, Sparepart, User } from '@/types/admin';
import type { ListFilters, Paginated } from '@/types/pagination';

/** Values of the sort menu, "column:direction"; the labels are sort_*. */
const SORTS = [
    'date:desc',
    'date:asc',
    'customer:asc',
    'customer:desc',
    'car:asc',
    'car:desc',
    'mechanic:asc',
    'mechanic:desc',
    'status:asc',
    'status:desc',
    'total:desc',
    'total:asc',
    'id:desc',
    'id:asc',
];

/** The 'car' sort uses the license plate. */
const sortLabel = (value: string) =>
    `sort_${value.replace('car', 'plate').replace(':', '_')}`;

const billOf = (service: Service) => {
    const total = Number(service.total_service ?? 0);
    const paid = Number(service.bayar_service ?? 0);

    return { total, paid, isPaid: paid > 0 && paid >= total };
};

export default function ServicesPage({
    services,
    filters,
    stats,
    mobils,
    mekaniks,
    spareparts,
    users,
}: {
    services: Paginated<Service>;
    filters: ListFilters;
    stats: {
        total: number;
        pending: number;
        inProgress: number;
        completed: number;
    };
    mobils: Mobil[];
    mekaniks: Mekanik[];
    spareparts: Sparepart[];
    users: User[];
}) {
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
        path: '/admin/services',
        filters,
        only: ['services', 'filters', 'stats'],
        defaults: { sort: 'date', dir: 'desc' },
    });

    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [editingService, setEditingService] = React.useState<Service | null>(
        null,
    );

    const openForm = (service: Service | null) => {
        setEditingService(service);
        setIsFormOpen(true);
    };

    // Deleting a customer also deletes their cars; the services stay without both.
    const customerOf = (service: Service) =>
        service.mobil?.pelanggan?.nama_pelanggan ?? t('svc_customer_gone');

    const nameOf = (service: Service) =>
        `SRV-${service.id} (${customerOf(service)})`;

    const setPaid = (service: Service, isPaid: boolean) => {
        const name = nameOf(service);
        const bill = billOf(service);
        const amounts = {
            paid: formatRupiah(bill.paid),
            total: formatRupiah(bill.total),
        };
        const description = !isPaid
            ? 'svc_unpay_desc'
            : bill.paid > 0
              ? 'svc_pay_partial_desc'
              : 'svc_pay_desc';

        confirmAction({
            title: fill(t(isPaid ? 'svc_pay_title' : 'svc_unpay_title'), {
                name,
            }),
            description: fill(t(description), amounts),
            confirmLabel: t(isPaid ? 'svc_pay_confirm' : 'svc_unpay'),
            run: (finish) =>
                router.patch(
                    `/admin/services/${service.id}/pay`,
                    { is_paid: isPaid },
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            toast.success(
                                fill(
                                    t(
                                        isPaid
                                            ? 'svc_pay_done'
                                            : 'svc_unpay_done',
                                    ),
                                    { name },
                                ),
                                // Replaces an earlier message about the same bill.
                                { id: `pay-${service.id}` },
                            );
                        },
                        onError: () => {
                            toast.error(t('svc_pay_failed'));
                        },
                        onFinish: finish,
                    },
                ),
        });
    };

    const deleteService = (service: Service) => {
        const name = nameOf(service);

        confirmAction({
            title: fill(t('ui_delete_title'), { name }),
            description: t('svc_delete_desc'),
            confirmLabel: t('ui_delete'),
            run: (finish) =>
                router.delete(`/admin/services/${service.id}`, {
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

    const columns: Column<Service>[] = [
        {
            key: 'customer',
            header: t('dash_col_customer'),
            sortKey: 'customer',
            isTitle: true,
            cell: (service) => (
                <>
                    <span className="font-bold">{customerOf(service)}</span>
                    <span className="block text-base font-normal text-ink-soft">
                        <span className="whitespace-nowrap">
                            SRV-{service.id}
                        </span>{' '}
                        &middot;{' '}
                        <span className="whitespace-nowrap">
                            {formatDate(service.tanggal_service, language)}
                        </span>
                    </span>
                </>
            ),
        },
        {
            key: 'car',
            header: t('dash_col_car'),
            sortKey: 'car',
            cell: ({ mobil }) =>
                mobil ? (
                    <>
                        {mobil.merk} {mobil.model}
                        <span className="block font-semibold whitespace-nowrap">
                            {mobil.no_polisi}
                        </span>
                    </>
                ) : (
                    t('svc_car_gone')
                ),
        },
        {
            key: 'job',
            header: t('svc_job'),
            // The server sends 'Unknown' when the mechanic's account is deleted.
            cell: ({ tipe_service, mekanik }) => (
                <>
                    {tipe_service}
                    <span className="block text-ink-soft">
                        {mekanik && mekanik.nama_mekanik !== 'Unknown'
                            ? `${t('dash_col_mechanic')}: ${mekanik.nama_mekanik}`
                            : t('svc_mechanic_gone')}
                    </span>
                </>
            ),
        },
        {
            key: 'status',
            header: t('dash_col_status'),
            sortKey: 'status',
            nowrap: true,
            cell: (service) => (
                <ServiceStatusBadge status={service.status_service} />
            ),
        },
        {
            key: 'total',
            header: t('svc_bill'),
            sortKey: 'total',
            nowrap: true,
            cell: (service) => {
                const { total, paid, isPaid } = billOf(service);

                return (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-semibold">
                            {formatRupiah(total)}
                        </span>
                        {isPaid ? (
                            <StatusBadge tone="success">
                                {t('svc_paid')}
                            </StatusBadge>
                        ) : total > 0 ? (
                            <StatusBadge tone="danger">
                                {t('svc_unpaid')}
                            </StatusBadge>
                        ) : (
                            <StatusBadge tone="neutral">
                                {t('svc_no_bill')}
                            </StatusBadge>
                        )}
                        {paid > 0 && paid < total && (
                            <span className="basis-full text-ink-soft">
                                {fill(t('svc_left_to_pay'), {
                                    amount: formatRupiah(total - paid),
                                })}
                            </span>
                        )}
                    </div>
                );
            },
        },
    ];

    const actions = (service: Service): RowAction[] => {
        const { total, isPaid } = billOf(service);
        const payment: RowAction[] = isPaid
            ? [
                  {
                      label: t('svc_unpay'),
                      icon: Undo2,
                      onSelect: () => setPaid(service, false),
                  },
              ]
            : total > 0 // paying a bill of Rp 0 would change nothing
              ? [
                    {
                        label: t('svc_pay'),
                        icon: Banknote,
                        primary: service.status_service !== 'batal',
                        onSelect: () => setPaid(service, true),
                    },
                ]
              : [];

        return [
            {
                label: t('ui_detail'),
                icon: FileText,
                primary: true,
                href: `/admin/services/${service.id}`,
            },
            {
                label: t('ui_edit'),
                icon: Pencil,
                onSelect: () => openForm(service),
            },
            ...payment,
            ...invoiceActions('service', service, t),
            {
                label: t('ui_delete'),
                icon: Trash2,
                destructive: true,
                onSelect: () => deleteService(service),
            },
        ];
    };

    return (
        <>
            <ListPage
                title={t('svc_title')}
                description={t('svc_desc')}
                action={{
                    label: t('dash_new_service'),
                    icon: Plus,
                    onClick: () => openForm(null),
                }}
                stats={[
                    [t('svc_total'), stats.total],
                    [t('svc_status_antri'), stats.pending],
                    [t('svc_status_proses'), stats.inProgress],
                    [t('svc_status_selesai'), stats.completed],
                ]}
            >
                <ListTools
                    search={search}
                    onSearch={setSearch}
                    searchLabel={t('svc_search')}
                    filter={{
                        value: filter || 'All',
                        onChange: setFilter,
                        options: [
                            ['All', t('dash_filter_all')],
                            ['antri', t('svc_status_antri')],
                            ['proses', t('svc_status_proses')],
                            ['selesai', t('svc_status_selesai')],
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
                            t(sortLabel(value)),
                        ]),
                    }}
                />
                <DataList
                    rows={services.data}
                    columns={columns}
                    actions={actions}
                    tableFrom="xl"
                    rowName={nameOf}
                    sort={{ ...sortConfig, onToggle: toggleSort }}
                    empty={
                        filters.search ||
                        filters.filter ||
                        filters.from ||
                        filters.to
                            ? t('svc_not_found')
                            : t('svc_empty')
                    }
                    footer={
                        <PaginationBar
                            paginator={services}
                            onPageChange={goToPage}
                        />
                    }
                />
            </ListPage>

            <ServiceFormModal
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingService(null);
                }}
                editingService={editingService}
                mobils={mobils}
                mekaniks={mekaniks}
                spareparts={spareparts}
                users={users}
            />
        </>
    );
}

ServicesPage.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/admin/dashboard',
        },
        {
            title: 'Services',
            href: '/admin/services',
        },
    ],
};
