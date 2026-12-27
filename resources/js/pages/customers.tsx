import { router } from '@inertiajs/react';
import { Car, Pencil, Trash2, UserPlus } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { CarFormModal } from '@/components/admin/customers/CarFormModal';
import { CustomerFormModal } from '@/components/admin/customers/CustomerFormModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { ListPage, ListTools } from '@/components/admin/ui/ListPage';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useLanguage } from '@/hooks/use-language';
import { useListQuery } from '@/hooks/use-list-query';
import { fill, formatDate } from '@/lib/utils';
import type { Customer } from '@/types/admin';
import type { ListFilters, Paginated } from '@/types/pagination';

/** Values of the sort menu, "column:direction", and their labels. */
const SORTS = [
    ['joined:desc', 'sort_added_desc'],
    ['joined:asc', 'sort_added_asc'],
    ['name:asc', 'inv_sort_name_asc'],
    ['name:desc', 'inv_sort_name_desc'],
    ['cars:desc', 'sort_cars_desc'],
    ['cars:asc', 'sort_cars_asc'],
    ['id:desc', 'sort_id_desc'],
    ['id:asc', 'sort_id_asc'],
];

export default function CustomersPage({
    customers,
    filters,
    stats,
}: {
    customers: Paginated<Customer>;
    filters: ListFilters;
    stats: {
        totalCustomers: number;
        totalVehicles: number;
        newThisMonth: number;
    };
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
        goToPage,
    } = useListQuery({
        path: '/admin/customers',
        filters,
        only: ['customers', 'filters', 'stats'],
        defaults: { sort: 'joined', dir: 'desc' },
    });

    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [editingCustomer, setEditingCustomer] =
        React.useState<Customer | null>(null);
    const [isCarFormOpen, setIsCarFormOpen] = React.useState(false);
    const [carOwner, setCarOwner] = React.useState<Customer | null>(null);

    const openForm = (customer: Customer | null) => {
        setEditingCustomer(customer);
        setIsFormOpen(true);
    };

    const deleteCustomer = (customer: Customer) => {
        const name = customer.nama_pelanggan;
        const count = customer.mobils?.length ?? 0;

        confirmAction({
            title: fill(t('ui_delete_title'), { name }),
            description: count
                ? fill(t('cus_delete_cars_desc'), { count })
                : t('cus_delete_desc'),
            confirmLabel: t('ui_delete'),
            run: (finish) =>
                router.delete(`/admin/customers/${customer.id}`, {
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

    const columns: Column<Customer>[] = [
        {
            key: 'name',
            header: t('cus_name'),
            sortKey: 'name',
            isTitle: true,
            cell: (customer) => (
                <>
                    <span className="font-bold">{customer.nama_pelanggan}</span>
                    <span className="block text-base font-normal text-ink-soft">
                        {customer.jenis_kelamin === 'L'
                            ? t('acct_male')
                            : customer.jenis_kelamin === 'P'
                              ? t('acct_female')
                              : t('cus_gender_empty')}
                    </span>
                </>
            ),
        },
        {
            key: 'id',
            header: t('svc_number'),
            sortKey: 'id',
            nowrap: true,
            cell: (customer) => `CUS-${customer.id}`,
        },
        {
            key: 'contact',
            header: t('cus_contact'),
            cell: (customer) => (
                <div className="@min-[1000px]:min-w-52">
                    <span className="block">
                        {customer.no_telp || t('cus_phone_empty')}
                    </span>
                    <span className="block">
                        {customer.email || t('cus_email_empty')}
                    </span>
                </div>
            ),
        },
        {
            key: 'cars',
            header: t('cus_car_list'),
            sortKey: 'cars',
            stack: true,
            cell: ({ mobils }) =>
                mobils?.length ? (
                    <ul className="flex flex-col gap-1">
                        {mobils.map((car) => (
                            <li key={car.id}>
                                {car.merk} {car.model}{' '}
                                <span className="font-semibold whitespace-nowrap">
                                    {car.no_polisi}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <span className="text-ink-soft">{t('cus_no_cars')}</span>
                ),
        },
        {
            key: 'joined',
            header: t('cus_joined'),
            sortKey: 'joined',
            nowrap: true,
            cell: (customer) =>
                formatDate(
                    customer.created_at || customer.tanggal_daftar,
                    language,
                ) || t('ui_not_filled'),
        },
    ];

    const actions = (customer: Customer): RowAction[] => [
        {
            label: t('ui_edit'),
            icon: Pencil,
            primary: true,
            onSelect: () => openForm(customer),
        },
        {
            label: t('dash_add_car'),
            icon: Car,
            onSelect: () => {
                setCarOwner(customer);
                setIsCarFormOpen(true);
            },
        },
        {
            label: t('ui_delete'),
            icon: Trash2,
            destructive: true,
            onSelect: () => deleteCustomer(customer),
        },
    ];

    return (
        <>
            <ListPage
                title={t('cus_title')}
                description={t('cus_desc')}
                action={{
                    label: t('dash_add_customer'),
                    icon: UserPlus,
                    onClick: () => openForm(null),
                }}
                stats={[
                    [t('cus_total'), stats.totalCustomers],
                    [t('cus_cars'), stats.totalVehicles],
                    [t('cus_new'), stats.newThisMonth],
                ]}
            >
                <ListTools
                    search={search}
                    onSearch={setSearch}
                    searchLabel={t('cus_search')}
                    filter={{
                        value: filter || 'All',
                        onChange: setFilter,
                        options: [
                            ['All', t('dash_filter_all')],
                            ['L', t('acct_male')],
                            ['P', t('acct_female')],
                        ],
                    }}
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
                    rows={customers.data}
                    columns={columns}
                    actions={actions}
                    tableFrom="xl"
                    rowName={(customer) => customer.nama_pelanggan}
                    sort={{ ...sortConfig, onToggle: toggleSort }}
                    empty={
                        filters.search || filters.filter
                            ? t('cus_not_found')
                            : t('cus_empty')
                    }
                    footer={
                        <PaginationBar
                            paginator={customers}
                            onPageChange={goToPage}
                        />
                    }
                />
            </ListPage>

            <CustomerFormModal
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingCustomer(null);
                }}
                editingCustomer={editingCustomer}
            />

            <CarFormModal
                isOpen={isCarFormOpen}
                onClose={() => {
                    setIsCarFormOpen(false);
                    setCarOwner(null);
                }}
                targetCustomerForCar={carOwner}
            />
        </>
    );
}

CustomersPage.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/admin/dashboard',
        },
        {
            title: 'Customers',
            href: '/admin/customers',
        },
    ],
};
