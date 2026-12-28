import { Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import { Button } from '@/components/ui/button';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useLanguage } from '@/hooks/use-language';
import { fill, formatDate } from '@/lib/utils';
import type { Sparepart } from '@/types/admin';
import type { Paginated } from '@/types/pagination';

interface Movement {
    id: number;
    date: string | null;
    change: number;
    /** Null for use from before the stock history was kept. */
    stock_after: number | null;
    reason: 'service' | 'order' | 'manual' | 'new';
    user: string | null;
    service: {
        id: number;
        deleted: boolean;
        plate: string | null;
        customer: string | null;
    } | null;
    order: { id: number; deleted: boolean; customer: string | null } | null;
}

/** Where a part was used, and every other change of its stock. */
export default function InventoryHistoryPage({
    part,
    movements,
}: {
    part: Pick<Sparepart, 'id' | 'nama_sparepart' | 'stock_sparepart'>;
    movements: Paginated<Movement>;
}) {
    const { t, language } = useLanguage();

    const describe = ({ reason, change, service, order }: Movement) => {
        if (reason === 'service') {
            return {
                text: fill(t(change < 0 ? 'his_service' : 'his_service_back'), {
                    number: service ? `SRV-${service.id}` : '',
                }),
                href:
                    service && !service.deleted
                        ? `/admin/services/${service.id}`
                        : null,
                deleted: service?.deleted,
                details: [service?.plate, service?.customer],
            };
        }

        if (reason === 'order') {
            return {
                text: fill(t('his_order'), {
                    number: order ? `#${order.id}` : '',
                }),
                href:
                    order && !order.deleted
                        ? `/admin/invoice?type=sparepart&id=${order.id}`
                        : null,
                deleted: order?.deleted,
                details: [order?.customer],
            };
        }

        return {
            text: t(reason === 'new' ? 'his_new' : 'his_manual'),
            href: null,
            deleted: false,
            details: [],
        };
    };

    const columns: Column<Movement>[] = [
        {
            key: 'what',
            header: t('his_what'),
            isTitle: true,
            cell: (movement) => {
                const { text, href, deleted, details } = describe(movement);
                const more = [...details, deleted && t('his_deleted')]
                    .filter(Boolean)
                    .join(' · ');

                return (
                    <>
                        {href ? (
                            <Link
                                href={href}
                                className="inline-flex min-h-12 items-center font-bold underline underline-offset-4"
                            >
                                {text}
                            </Link>
                        ) : (
                            <span className="font-bold">{text}</span>
                        )}
                        {more && (
                            <span className="block text-base font-normal text-ink-soft">
                                {more}
                            </span>
                        )}
                    </>
                );
            },
        },
        {
            key: 'date',
            header: t('his_date'),
            nowrap: true,
            // Earlier use only has the day of the service or order.
            cell: ({ date, stock_after }) =>
                formatDate(date, language, stock_after !== null),
        },
        {
            key: 'change',
            header: t('his_change'),
            nowrap: true,
            cell: ({ change }) => (
                <span className="font-bold">
                    {change > 0 ? `+${change}` : `−${Math.abs(change)}`}
                </span>
            ),
        },
        {
            key: 'after',
            header: t('his_after'),
            cell: ({ stock_after }) => stock_after ?? t('his_unknown'),
        },
        {
            key: 'user',
            header: t('his_user'),
            cell: ({ user }) => user ?? t('his_unknown'),
        },
    ];

    return (
        <ListPage
            title={t('his_title')}
            description={part.nama_sparepart}
            tools={
                <Button variant="quiet" size="touch" asChild>
                    <Link href="/admin/inventory">
                        <ArrowLeft aria-hidden="true" />
                        {t('his_back')}
                    </Link>
                </Button>
            }
            stats={[[t('his_now'), part.stock_sparepart]]}
        >
            <DataList
                rows={movements.data}
                columns={columns}
                rowName={(movement) => describe(movement).text}
                empty={t('his_empty')}
                footer={
                    <PaginationBar
                        paginator={movements}
                        onPageChange={(page) =>
                            router.get(
                                `/admin/inventory/${part.id}/history`,
                                { page },
                                { only: ['movements'] },
                            )
                        }
                    />
                }
            />
        </ListPage>
    );
}

InventoryHistoryPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Inventory', href: '/admin/inventory' },
        { title: 'Stock history', href: '#' },
    ],
};
