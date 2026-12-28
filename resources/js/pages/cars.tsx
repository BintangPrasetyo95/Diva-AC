import { ChevronDown, Pencil, Plus } from 'lucide-react';
import React from 'react';
import { CarCreateModal } from '@/components/admin/cars/CarCreateModal';
import { CarEditModal } from '@/components/admin/cars/CarEditModal';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { ListPage, ListTools } from '@/components/admin/ui/ListPage';
import { ServiceStatusBadge } from '@/components/admin/ui/ServiceStatusBadge';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useLanguage } from '@/hooks/use-language';
import { useListQuery } from '@/hooks/use-list-query';
import { fill, formatDate, formatRupiah } from '@/lib/utils';
import type { Customer, Mobil, Service } from '@/types/admin';
import type { ListFilters, Paginated } from '@/types/pagination';

interface CarRow extends Mobil {
    pelanggan: Customer;
    services: Service[];
}

interface CustomerOption {
    id: number;
    name: string;
    telp: string | null;
}

/** Values of the sort menu, "column:direction", and their labels. */
const SORTS = [
    ['date:desc', 'sort_added_desc'],
    ['date:asc', 'sort_added_asc'],
    ['plate:asc', 'sort_plate_asc'],
    ['plate:desc', 'sort_plate_desc'],
    ['merk:asc', 'sort_brand_asc'],
    ['merk:desc', 'sort_brand_desc'],
    ['customer:asc', 'sort_owner_asc'],
    ['customer:desc', 'sort_owner_desc'],
];

export default function CarsPage({
    cars,
    customers,
    filters,
    stats,
}: {
    cars: Paginated<CarRow>;
    customers: CustomerOption[];
    filters: ListFilters;
    stats: { totalCars: number; carsWithService: number };
}) {
    const { t } = useLanguage();
    const {
        search,
        setSearch,
        sortConfig,
        setSortConfig,
        toggleSort,
        goToPage,
    } = useListQuery({
        path: '/admin/cars',
        filters,
        only: ['cars', 'filters', 'stats'],
        defaults: { sort: 'date', dir: 'desc' },
    });

    const [isCreateOpen, setIsCreateOpen] = React.useState(false);
    const [isEditOpen, setIsEditOpen] = React.useState(false);
    const [editingCar, setEditingCar] = React.useState<CarRow | null>(null);

    const columns: Column<CarRow>[] = [
        {
            key: 'car',
            header: t('car_name'),
            sortKey: 'merk',
            isTitle: true,
            cell: (car) => (
                <>
                    <span className="font-bold">
                        {car.merk} {car.model}
                    </span>
                    {car.tahun && (
                        <span className="block text-base font-normal text-ink-soft">
                            {car.tahun}
                        </span>
                    )}
                </>
            ),
        },
        {
            key: 'plate',
            header: t('car_plate'),
            sortKey: 'plate',
            nowrap: true,
            cell: (car) => (
                <span className="font-semibold">{car.no_polisi}</span>
            ),
        },
        {
            key: 'owner',
            header: t('dash_col_owner'),
            sortKey: 'customer',
            cell: ({ pelanggan: owner }) =>
                owner ? (
                    <>
                        {owner.nama_pelanggan}
                        <span className="block text-ink-soft">
                            {owner.no_telp || t('cus_phone_empty')}
                        </span>
                    </>
                ) : (
                    t('svc_customer_gone')
                ),
        },
        {
            key: 'history',
            header: t('car_history'),
            stack: true,
            cell: (car) => <ServiceHistory services={car.services} />,
        },
    ];

    const actions = (car: CarRow): RowAction[] => [
        {
            label: t('ui_edit'),
            icon: Pencil,
            primary: true,
            onSelect: () => {
                setEditingCar(car);
                setIsEditOpen(true);
            },
        },
    ];

    return (
        <>
            <ListPage
                title={t('car_title')}
                description={t('car_desc')}
                action={{
                    label: t('dash_add_car'),
                    icon: Plus,
                    onClick: () => setIsCreateOpen(true),
                }}
                stats={[
                    [t('car_total'), stats.totalCars],
                    [t('car_serviced'), stats.carsWithService],
                ]}
            >
                <ListTools
                    search={search}
                    onSearch={setSearch}
                    searchLabel={t('car_search')}
                    sort={{
                        config: sortConfig,
                        onChange: setSortConfig,
                        options: SORTS.map(([value, label]) => [
                            value,
                            t(label),
                        ]),
                    }}
                />
                <DataList
                    rows={cars.data}
                    columns={columns}
                    actions={actions}
                    rowName={(car) =>
                        `${car.merk} ${car.model ?? ''} ${car.no_polisi}`
                    }
                    sort={{ ...sortConfig, onToggle: toggleSort }}
                    empty={filters.search ? t('car_not_found') : t('car_empty')}
                    footer={
                        <PaginationBar
                            paginator={cars}
                            onPageChange={goToPage}
                        />
                    }
                />
            </ListPage>

            <CarCreateModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                customers={customers}
            />
            <CarEditModal
                isOpen={isEditOpen}
                onClose={() => {
                    setIsEditOpen(false);
                    setEditingCar(null);
                }}
                customers={customers}
                editingCar={editingCar}
            />
        </>
    );
}

/** The latest service, with the earlier ones folded: a regular car has many. */
function ServiceHistory({ services }: { services: Service[] }) {
    const { t } = useLanguage();
    const [latest, ...earlier] = [...services].sort(
        (a, b) =>
            b.tanggal_service.localeCompare(a.tanggal_service) || b.id - a.id,
    );

    if (!latest) {
        return <span className="text-ink-soft">{t('car_no_history')}</span>;
    }

    return (
        <div className="min-w-56">
            <ServiceSummary service={latest} />
            {earlier.length > 0 && (
                <details className="group mt-2">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-lg font-semibold underline outline-none focus-visible:ring-2 focus-visible:ring-ink [&::-webkit-details-marker]:hidden">
                        {fill(t('car_more_history'), {
                            count: earlier.length,
                        })}
                        <ChevronDown
                            aria-hidden="true"
                            className="size-5 shrink-0 group-open:rotate-180"
                        />
                    </summary>
                    <ul className="flex flex-col gap-3">
                        {earlier.map((service) => (
                            <li
                                key={service.id}
                                className="border-t border-line pt-3"
                            >
                                <ServiceSummary service={service} />
                            </li>
                        ))}
                    </ul>
                </details>
            )}
        </div>
    );
}

function ServiceSummary({ service }: { service: Service }) {
    const { language } = useLanguage();

    return (
        <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {formatDate(service.tanggal_service, language)}
                <ServiceStatusBadge status={service.status_service} />
            </div>
            <p>
                {service.tipe_service.replace(/_/g, ' ')},{' '}
                <span className="font-semibold">
                    {formatRupiah(service.total_service ?? 0)}
                </span>
            </p>
            {service.catatan && (
                <p className="text-ink-soft">{service.catatan}</p>
            )}
        </>
    );
}

CarsPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Customers', href: '/admin/customers' },
        { title: 'Cars', href: '/admin/cars' },
    ],
};
