import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Pencil, Printer } from 'lucide-react';
import React from 'react';
import { ServiceFormModal } from '@/components/admin/services/ServiceFormModal';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import { Facts, Panel } from '@/components/admin/ui/Panel';
import { ServiceStatusBadge } from '@/components/admin/ui/ServiceStatusBadge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { formatDate, formatRupiah } from '@/lib/utils';
import type { Auth } from '@/types';
import type { Mekanik, Mobil, Service, Sparepart, User } from '@/types/admin';

interface Line {
    id: string;
    name: string;
    kind: string;
    quantity: number;
    price: number;
}

/** Seen by staff and by the customer who owns the car. */
export default function ServiceDetails({
    service,
    mobils,
    mekaniks,
    spareparts,
    users,
}: {
    service: Service;
    mobils: Mobil[];
    mekaniks: Mekanik[];
    spareparts: Sparepart[];
    users: User[];
}) {
    const { t, language } = useLanguage();
    const { role } = usePage().props.auth.user;
    const [isEditOpen, setIsEditOpen] = React.useState(false);
    const { mobil, mekanik } = service;
    const customer = mobil?.pelanggan;

    /** Empty contact details are stored as '-' or left out. */
    const filled = (value: string | null | undefined) =>
        value && value !== '-' ? value : t('ui_not_filled');

    const jobs = service.jasas ?? [];
    const lines: Line[] = [
        ...(jobs.length > 0
            ? jobs.map((job, index) => ({
                  id: `job-${index}`,
                  name: job.nama_jasa,
                  kind: t('svc_labour'),
                  quantity: job.jumlah ?? 1,
                  price: Number(job.harga_jasa),
              }))
            : [
                  // Old services have one price and no lines.
                  {
                      id: 'job',
                      name: service.tipe_service,
                      kind: t('svc_labour'),
                      quantity: 1,
                      price: Number(service.harga_service),
                  },
              ]),
        ...(service.spareparts ?? []).map((part) => ({
            id: `part-${part.id}`,
            name: part.nama_sparepart,
            kind: t('svc_parts'),
            quantity: part.pivot?.jumlah ?? 0,
            price: Number(part.pivot?.harga_satuan ?? 0),
        })),
    ];

    const columns: Column<Line>[] = [
        {
            key: 'name',
            header: t('svc_line_name'),
            isTitle: true,
            cell: ({ name, kind }) => (
                <>
                    <span className="font-bold">{name}</span>
                    <span className="block text-base font-normal text-ink-soft">
                        {kind}
                    </span>
                </>
            ),
        },
        {
            key: 'quantity',
            header: t('ui_line_qty'),
            nowrap: true,
            cell: ({ quantity }) => quantity,
        },
        {
            key: 'price',
            header: t('ui_line_price'),
            nowrap: true,
            cell: ({ price }) => formatRupiah(price),
        },
        {
            key: 'total',
            header: t('ui_line_total'),
            nowrap: true,
            cell: ({ quantity, price }) => (
                <span className="font-semibold">
                    {formatRupiah(quantity * price)}
                </span>
            ),
        },
    ];

    return (
        <>
            <ListPage
                title={`${t('category_service')} SRV-${service.id}`}
                description={service.tipe_service}
                tools={
                    <>
                        <Button variant="quiet" size="touch" asChild>
                            <Link
                                href={
                                    role === 'customer'
                                        ? '/admin/my-account'
                                        : '/admin/services'
                                }
                            >
                                <ArrowLeft aria-hidden="true" />
                                {t(
                                    role === 'customer'
                                        ? 'svc_back_account'
                                        : 'svc_back_list',
                                )}
                            </Link>
                        </Button>
                        <Button variant="quiet" size="touch" asChild>
                            <a
                                href={`/admin/invoice?type=service&id=${service.id}`}
                                target="_blank"
                                rel="noopener"
                            >
                                <Printer aria-hidden="true" />
                                {t('invoice_print')}
                            </a>
                        </Button>
                    </>
                }
                action={
                    role === 'admin'
                        ? {
                              label: t('svc_edit'),
                              icon: Pencil,
                              onClick: () => setIsEditOpen(true),
                          }
                        : undefined
                }
            >
                <div className="grid gap-4 sm:gap-6 @3xl:grid-cols-2">
                    <Panel
                        title={t('category_service')}
                        aside={
                            <ServiceStatusBadge
                                status={service.status_service}
                            />
                        }
                        className="@3xl:col-span-2"
                    >
                        <Facts
                            items={[
                                [t('svc_job'), service.tipe_service],
                                [
                                    t('svc_date'),
                                    formatDate(
                                        service.tanggal_service,
                                        language,
                                    ),
                                ],
                                [
                                    t('dash_col_mechanic'),
                                    // 'Unknown' is what the server sends for a deleted account.
                                    mekanik &&
                                    mekanik.nama_mekanik !== 'Unknown'
                                        ? mekanik.nama_mekanik
                                        : t('svc_mechanic_gone'),
                                ],
                                [
                                    t('bkg_notes'),
                                    service.catatan || t('svc_no_notes'),
                                ],
                            ]}
                        />
                    </Panel>
                    <Panel title={t('dash_col_customer')}>
                        {customer ? (
                            <Facts
                                items={[
                                    [t('cus_name'), customer.nama_pelanggan],
                                    [t('bkg_phone'), filled(customer.no_telp)],
                                    [
                                        t('sell_address'),
                                        filled(customer.alamat),
                                    ],
                                ]}
                            />
                        ) : (
                            <p>{t('svc_customer_gone')}</p>
                        )}
                    </Panel>
                    <Panel title={t('dash_col_car')}>
                        {mobil ? (
                            <Facts
                                items={[
                                    [
                                        t('car_name'),
                                        `${mobil.merk} ${mobil.model ?? ''}`,
                                    ],
                                    [t('car_plate'), mobil.no_polisi],
                                    [
                                        t('car_year'),
                                        mobil.tahun ?? t('ui_not_filled'),
                                    ],
                                    [t('car_color'), filled(mobil.warna)],
                                ]}
                            />
                        ) : (
                            <p>{t('svc_car_gone')}</p>
                        )}
                    </Panel>
                </div>

                <Panel plain title={t('svc_bill')}>
                    <DataList
                        rows={lines}
                        columns={columns}
                        rowName={({ name }) => name}
                        tableFrom="md"
                        empty={t('svc_no_bill')}
                        footer={
                            <p className="flex flex-wrap justify-between gap-x-4 border-t border-line px-4 py-4 text-lg font-bold">
                                <span>{t('svc_total')}</span>
                                <span>
                                    {formatRupiah(service.total_service ?? 0)}
                                </span>
                            </p>
                        }
                    />
                </Panel>
            </ListPage>

            <ServiceFormModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                editingService={service}
                mobils={mobils}
                mekaniks={mekaniks}
                spareparts={spareparts}
                users={users}
            />
        </>
    );
}

ServiceDetails.layout = ({ auth }: { auth: Auth }) => ({
    breadcrumbs:
        auth.user.role === 'customer'
            ? [
                  { title: 'My Account', href: '/admin/my-account' },
                  { title: 'Details', href: '' },
              ]
            : [
                  { title: 'Dashboard', href: '/admin/dashboard' },
                  { title: 'Services', href: '/admin/services' },
                  { title: 'Details', href: '' },
              ],
});
