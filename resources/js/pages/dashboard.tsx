import { Link, router, usePage } from '@inertiajs/react';
import { FileText, Loader2, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { SystemProblems } from '@/components/admin/SystemProblems';
import type { SystemProblem } from '@/components/admin/SystemProblems';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import type { Stat } from '@/components/admin/ui/ListPage';
import { Panel } from '@/components/admin/ui/Panel';
import { ServiceStatusBadge } from '@/components/admin/ui/ServiceStatusBadge';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving } from '@/hooks/use-save-guard';
import { fill, formatDate, formatRupiah } from '@/lib/utils';
import type { Service } from '@/types/admin';

/** The latest services; '-' for a customer or car that is deleted. */
interface RecentService {
    id: number;
    customer: string;
    car: string;
    type: string;
    status: Service['status_service'];
    date: string;
}

interface Props {
    monthlyRevenue: number;
    /** Percentage compared with last month, null when there is nothing to compare. */
    revenueDelta: number | null;
    totalServices: number;
    lowStockParts: number;
    outOfStockParts: number;
    newCustomers: number;
    customerDelta: number | null;
    recentServices: RecentService[];
    /** At most five. */
    stockAlerts: { name: string; stock: number }[];
    isStoreOpen: boolean;
    /** Admins only; comes after the page itself. */
    problems?: SystemProblem[];
}

export default function Dashboard({
    monthlyRevenue,
    revenueDelta,
    totalServices,
    lowStockParts,
    outOfStockParts,
    newCustomers,
    customerDelta,
    recentServices,
    stockAlerts,
    isStoreOpen,
    problems,
}: Props) {
    const { t, language } = useLanguage();
    const isSaving = useIsSaving();
    const isAdmin = usePage().props.auth.user.role === 'admin';

    const toggleStoreStatus = () => {
        const isOpen = !isStoreOpen;

        router.post(
            '/admin/store-status',
            { is_open: isOpen },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        t(isOpen ? 'store_opened' : 'store_closed_done'),
                        { id: 'store-status' }, // replaces the message of the last change
                    );
                },
                onError: () => {
                    toast.error(t('store_failed'), { id: 'store-status' });
                },
            },
        );
    };

    /** "Naik 12% dari bulan lalu" */
    const change = (delta: number | null) =>
        delta === null
            ? undefined
            : delta === 0
              ? t('dash_change_none')
              : fill(t(delta > 0 ? 'dash_change_up' : 'dash_change_down'), {
                    percent: Math.abs(delta).toLocaleString(
                        language === 'id' ? 'id-ID' : 'en-GB',
                    ),
                });

    const stats: Stat[] = [
        [t('dash_stat_total_services'), totalServices],
        [
            t('dash_stock_low'),
            lowStockParts,
            {
                note:
                    outOfStockParts > 0
                        ? fill(t('dash_stock_gone'), {
                              count: outOfStockParts,
                          })
                        : undefined,
            },
        ],
    ];

    if (isAdmin) {
        stats.unshift([
            t('dash_revenue_month'),
            formatRupiah(monthlyRevenue),
            { note: change(revenueDelta), wide: true },
        ]);
        stats.push([
            t('dash_customers_month'),
            newCustomers,
            { note: change(customerDelta), wide: true },
        ]);
    }

    const customerOf = ({ customer }: RecentService) =>
        customer === '-' ? t('svc_customer_gone') : customer;

    const columns: Column<RecentService>[] = [
        {
            key: 'customer',
            header: t('dash_col_customer'),
            isTitle: true,
            cell: (service) => (
                <>
                    <span className="font-bold">{customerOf(service)}</span>
                    <span className="block text-base font-normal text-ink-soft">
                        SRV-{service.id} &middot; {service.type}
                    </span>
                </>
            ),
        },
        {
            key: 'car',
            header: t('dash_col_car'),
            cell: ({ car }) => (car === '-' ? t('svc_car_gone') : car),
        },
        {
            key: 'status',
            header: t('dash_col_status'),
            nowrap: true,
            cell: ({ status }) => <ServiceStatusBadge status={status} />,
        },
        {
            key: 'date',
            header: t('dash_col_date'),
            nowrap: true,
            cell: ({ date }) => formatDate(date, language),
        },
    ];

    return (
        <ListPage
            title={t('dash_title')}
            description={t('dash_welcome')}
            tools={
                isAdmin && (
                    <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge tone={isStoreOpen ? 'success' : 'neutral'}>
                            {t(isStoreOpen ? 'store_open' : 'store_closed')}
                        </StatusBadge>
                        <Button
                            type="button"
                            variant="quiet"
                            size="touch"
                            disabled={isSaving}
                            onClick={toggleStoreStatus}
                        >
                            {isSaving && <Loader2 className="animate-spin" />}
                            {t(
                                isStoreOpen
                                    ? 'store_set_closed'
                                    : 'store_set_open',
                            )}
                        </Button>
                    </div>
                )
            }
            action={{
                label: t('dash_open_services'),
                icon: Wrench,
                href: '/admin/services',
            }}
            notice={isAdmin && <SystemProblems problems={problems} />}
            stats={stats}
        >
            <div className="grid gap-6 @5xl:grid-cols-3">
                <Panel
                    plain
                    title={t('dash_recent_services')}
                    className="@5xl:col-span-2"
                >
                    <DataList
                        rows={recentServices}
                        columns={columns}
                        actions={({ id }) => [
                            {
                                label: t('ui_detail'),
                                icon: FileText,
                                primary: true,
                                href: `/admin/services/${id}`,
                            },
                        ]}
                        rowName={(service) =>
                            `SRV-${service.id} (${customerOf(service)})`
                        }
                        tableFrom="md"
                        empty={t('dash_services_empty')}
                    />
                </Panel>

                <Panel
                    title={t('dash_stock_alerts')}
                    description={
                        lowStockParts > stockAlerts.length
                            ? fill(t('dash_stock_first'), {
                                  shown: stockAlerts.length,
                                  total: lowStockParts,
                              })
                            : undefined
                    }
                    className="self-start"
                >
                    {stockAlerts.length === 0 ? (
                        <p>{t('dash_stock_fine')}</p>
                    ) : (
                        <ul className="divide-y divide-line">
                            {stockAlerts.map(({ name, stock }, index) => (
                                <li
                                    key={index}
                                    className="flex items-center justify-between gap-4 py-3 first:pt-0"
                                >
                                    <span className="min-w-0 font-semibold wrap-anywhere">
                                        {name}
                                    </span>
                                    <span className="shrink-0">
                                        <StatusBadge
                                            tone={
                                                stock > 0 ? 'warning' : 'danger'
                                            }
                                        >
                                            {stock > 0
                                                ? fill(t('dash_stock_left'), {
                                                      count: stock,
                                                  })
                                                : t('dash_stock_none')}
                                        </StatusBadge>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                    <Button variant="quiet" size="touch" asChild>
                        <Link href="/admin/inventory">
                            {t('dash_open_stock')}
                        </Link>
                    </Button>
                </Panel>
            </div>
        </ListPage>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/admin/dashboard' }],
};
