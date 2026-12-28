import { Link } from '@inertiajs/react';
import {
    Car,
    FileText,
    Pencil,
    Printer,
    ShoppingBag,
    User,
    Wrench,
} from 'lucide-react';
import React from 'react';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column, RowAction } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import { Facts, Panel } from '@/components/admin/ui/Panel';
import { ServiceStatusBadge } from '@/components/admin/ui/ServiceStatusBadge';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { fill, formatDate, formatRupiah } from '@/lib/utils';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';
import type { Service } from '@/types/admin';

interface Profile {
    name: string;
    username: string | null;
    email: string | null;
    no_telp: string | null;
    alamat: string | null;
    jenis_kelamin: 'L' | 'P' | null;
    tanggal_daftar: string | null;
    role: string;
}

interface CarItem {
    id: number;
    merk: string;
    model: string | null;
    tahun: number | null;
    no_polisi: string;
    warna: string | null;
    keterangan: string | null;
    service_count: number;
}

interface ServiceItem {
    id: number;
    car: string;
    no_polisi: string;
    mekanik: string;
    tanggal_service: string;
    tipe_service: string;
    status_service: Service['status_service'];
    total_service: number;
}

interface Order {
    id: number;
    tanggal_penjualan: string;
    status: string;
    total_harga: number;
    bayar: number;
    kembali: number;
    items: { name: string; qty: number; harga: number }[];
}

interface Props {
    profile: Profile;
    cars: CarItem[];
    services: ServiceItem[];
    sparepartOrders: Order[];
}

const TABS = [
    { id: 'profile', label: 'acct_profile', icon: User },
    { id: 'cars', label: 'acct_cars', icon: Car },
    { id: 'services', label: 'acct_history', icon: Wrench },
    { id: 'orders', label: 'acct_purchases', icon: ShoppingBag },
] as const;

const ORDER_TONES: Record<string, 'success' | 'warning' | 'neutral'> = {
    selesai: 'success',
    pending: 'warning',
    batal: 'neutral',
};

/** The own data of a customer or a staff member. */
export default function MyAccount({
    profile,
    cars,
    services,
    sparepartOrders,
}: Props) {
    const { t, language } = useLanguage();
    const [tab, setTab] =
        React.useState<(typeof TABS)[number]['id']>('profile');

    /** Some empty values are stored as '-'. */
    const filled = (value: string | number | null) =>
        value && value !== '-' ? value : t('ui_not_filled');

    // Only printing: download and share need the full service or sale.
    const printAction = (
        type: 'service' | 'sparepart',
        id: number,
    ): RowAction => ({
        label: t('invoice_print'),
        icon: Printer,
        primary: true,
        href: `/admin/invoice?type=${type}&id=${id}`,
        newTab: true,
    });

    const carColumns: Column<CarItem>[] = [
        {
            key: 'car',
            header: t('car_name'),
            isTitle: true,
            cell: (car) => (
                <span className="font-bold">
                    {car.merk} {car.model}
                </span>
            ),
        },
        {
            key: 'plate',
            header: t('car_plate'),
            nowrap: true,
            cell: (car) => car.no_polisi,
        },
        {
            key: 'year',
            header: t('car_year'),
            cell: (car) => filled(car.tahun),
        },
        {
            key: 'color',
            header: t('car_color'),
            cell: (car) => filled(car.warna),
        },
        {
            key: 'services',
            header: t('acct_service_count'),
            cell: (car) =>
                car.service_count > 0 ? car.service_count : t('car_no_history'),
        },
        {
            key: 'notes',
            header: t('bkg_notes'),
            cell: (car) => car.keterangan || t('svc_no_notes'),
        },
    ];

    const serviceColumns: Column<ServiceItem>[] = [
        {
            key: 'job',
            header: t('svc_job'),
            isTitle: true,
            cell: (service) => (
                <>
                    <span className="font-bold">{service.tipe_service}</span>
                    <span className="block text-base font-normal text-ink-soft">
                        SRV-{service.id} &middot;{' '}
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
            cell: ({ car, no_polisi }) =>
                car === '-' ? (
                    t('svc_car_gone')
                ) : (
                    <>
                        {car}
                        <span className="block font-semibold whitespace-nowrap">
                            {no_polisi}
                        </span>
                    </>
                ),
        },
        {
            key: 'mechanic',
            header: t('dash_col_mechanic'),
            cell: ({ mekanik }) =>
                ['-', 'Unknown'].includes(mekanik)
                    ? t('svc_mechanic_gone')
                    : mekanik,
        },
        {
            key: 'status',
            header: t('dash_col_status'),
            nowrap: true,
            cell: (service) => (
                <ServiceStatusBadge status={service.status_service} />
            ),
        },
        {
            key: 'total',
            header: t('svc_bill'),
            nowrap: true,
            cell: (service) => (
                <span className="font-semibold">
                    {formatRupiah(service.total_service)}
                </span>
            ),
        },
    ];

    const orderColumns: Column<Order>[] = [
        {
            key: 'order',
            header: t('acct_order'),
            isTitle: true,
            cell: (order) => (
                <>
                    <span className="font-bold">#{order.id}</span>
                    <span className="block text-base font-normal whitespace-nowrap text-ink-soft">
                        {formatDate(order.tanggal_penjualan, language)}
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
                        {items.map((item, index) => (
                            <li key={index}>
                                <span className="font-semibold">
                                    {item.qty} ×
                                </span>{' '}
                                {item.name}{' '}
                                <span className="whitespace-nowrap text-ink-soft">
                                    ({formatRupiah(item.harga * item.qty)})
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    t('sell_no_items')
                ),
        },
        {
            key: 'total',
            header: t('sell_col_total'),
            nowrap: true,
            cell: (order) => (
                <span className="font-semibold">
                    {formatRupiah(order.total_harga)}
                </span>
            ),
        },
        {
            key: 'paid',
            header: t('acct_paid'),
            nowrap: true,
            cell: (order) => formatRupiah(order.bayar),
        },
        {
            key: 'change',
            header: t('acct_change_money'),
            nowrap: true,
            cell: (order) => formatRupiah(order.kembali),
        },
        {
            key: 'status',
            header: t('sell_col_status'),
            nowrap: true,
            cell: ({ status }) => (
                <StatusBadge tone={ORDER_TONES[status] ?? 'neutral'}>
                    {status === 'batal'
                        ? t('svc_status_batal')
                        : t(`sell_status_${status}`, status)}
                </StatusBadge>
            ),
        },
    ];

    const counts = {
        profile: null,
        cars: cars.length,
        services: services.length,
        orders: sparepartOrders.length,
    };

    return (
        <ListPage title={t('acct_title')} description={t('acct_desc')}>
            <div className="grid grid-cols-2 gap-2 @3xl:grid-cols-4">
                {TABS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={tab === id}
                        onClick={() => setTab(id)}
                        className="flex min-h-12 cursor-pointer flex-wrap items-center justify-center gap-x-2 rounded-xl border border-control bg-panel px-2 py-2 leading-tight font-semibold outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-panel aria-pressed:border-red-600 aria-pressed:bg-red-600 aria-pressed:text-white"
                    >
                        <Icon
                            aria-hidden="true"
                            className="size-5 shrink-0 @max-md:hidden"
                        />
                        {t(label)}
                        {counts[id] !== null && ` (${counts[id]})`}
                    </button>
                ))}
            </div>

            {tab === 'profile' && (
                <Panel
                    title={profile.name}
                    description={
                        profile.role === 'customer'
                            ? t('dash_col_customer')
                            : t(`usr_role_${profile.role}`)
                    }
                    aside={
                        <Button variant="quiet" size="touch" asChild>
                            <Link href={edit()}>
                                <Pencil aria-hidden="true" />
                                {t('nav_account_settings')}
                            </Link>
                        </Button>
                    }
                >
                    <Facts
                        items={[
                            [t('auth_username'), filled(profile.username)],
                            [t('auth_email'), filled(profile.email)],
                            [t('bkg_phone'), filled(profile.no_telp)],
                            [t('sell_address'), filled(profile.alamat)],
                            [
                                t('acct_gender'),
                                profile.jenis_kelamin === 'L'
                                    ? t('acct_male')
                                    : profile.jenis_kelamin === 'P'
                                      ? t('acct_female')
                                      : t('ui_not_filled'),
                            ],
                            [
                                t('acct_register_date'),
                                formatDate(profile.tanggal_daftar, language) ||
                                    t('ui_not_filled'),
                            ],
                        ]}
                    />
                </Panel>
            )}

            {tab === 'cars' && (
                <DataList
                    rows={cars}
                    columns={carColumns}
                    rowName={(car) => car.no_polisi}
                    empty={t('acct_no_cars')}
                />
            )}

            {tab === 'services' && (
                <DataList
                    rows={services}
                    columns={serviceColumns}
                    actions={({ id }) => [
                        {
                            label: t('ui_detail'),
                            icon: FileText,
                            primary: true,
                            href: `/admin/services/${id}`,
                        },
                        printAction('service', id),
                    ]}
                    rowName={({ id }) => `SRV-${id}`}
                    tableFrom="xl"
                    empty={t('acct_no_services')}
                />
            )}

            {tab === 'orders' && (
                <DataList
                    rows={sparepartOrders}
                    columns={orderColumns}
                    actions={({ id }) => [printAction('sparepart', id)]}
                    rowName={({ id }) => fill(t('acct_order_name'), { id })}
                    tableFrom="xl"
                    empty={t('acct_no_purchases')}
                />
            )}
        </ListPage>
    );
}

MyAccount.layout = ({ auth }: { auth: Auth }) => ({
    breadcrumbs: [
        // Customers have no dashboard: this is their first page.
        ...(auth.user.role === 'customer'
            ? []
            : [{ title: 'dash_title', href: '/admin/dashboard' }]),
        { title: 'acct_title', href: '/admin/my-account' },
    ],
});
