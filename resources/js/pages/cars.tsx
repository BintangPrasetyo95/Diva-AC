import { Head } from '@inertiajs/react';
import type { Variants } from 'framer-motion';
import { m, LazyMotion, domAnimation } from 'framer-motion';
import {
    Car,
    Search,
    Calendar,
    Wrench,
    ArrowUpDown,
    Plus,
    MoreHorizontal,
    Pencil,
} from 'lucide-react';
import React from 'react';
import { CarCreateModal } from '@/components/admin/cars/CarCreateModal';
import { CarEditModal } from '@/components/admin/cars/CarEditModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DataTable,
    DataTableBody,
    DataTableHead,
    DataTableInner,
} from '@/components/ui/DataTable';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { useLanguage } from '@/hooks/use-language';
import { useListQuery } from '@/hooks/use-list-query';
import type { ListFilters, Paginated } from '@/types/pagination';

interface Sparepart {
    id: number;
    nama_sparepart: string;
    pivot: {
        jumlah: number;
        harga_satuan: number;
    };
}

interface Service {
    id: number;
    tanggal_service: string;
    tipe_service: string;
    total_service: number;
    status_service: 'menunggu' | 'proses' | 'selesai';
    catatan: string | null;
    spareparts: Sparepart[];
}

interface Customer {
    id: number;
    nama_pelanggan: string;
    no_telp: string;
}

interface Mobil {
    id: number;
    merk: string;
    model: string | null;
    tahun: number | null;
    no_polisi: string;
    warna: string | null;
    keterangan: string | null;
    pelanggan: Customer;
    services: Service[];
    created_at?: string;
}

interface CustomerOption {
    id: number;
    name: string;
    telp: string;
}

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 },
    },
};

const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { type: 'spring', stiffness: 100, damping: 12 },
    },
};

export default function CarsPage({
    cars,
    customers,
    filters,
    stats,
}: {
    cars: Paginated<Mobil>;
    customers: CustomerOption[];
    filters: ListFilters;
    stats: { totalCars: number; carsWithService: number };
}) {
    const { t } = useLanguage();
    const {
        search: searchQuery,
        setSearch: setSearchQuery,
        sortConfig,
        setSortConfig,
        toggleSort: handleSort,
        goToPage,
    } = useListQuery({
        path: '/admin/cars',
        filters,
        only: ['cars', 'filters', 'stats'],
        defaults: { sort: 'date', dir: 'desc' },
    });
    const { totalCars, carsWithService } = stats;
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
    const [editingCar, setEditingCar] = React.useState<Mobil | null>(null);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const getSortIcon = (key: string) => {
        if (sortConfig.key !== key) {
            return (
                <ArrowUpDown className="size-3 opacity-20 transition-opacity group-hover:opacity-50" />
            );
        }

        return sortConfig.direction === 'asc' ? (
            <ArrowUpDown className="size-3 text-red-600" />
        ) : (
            <ArrowUpDown className="size-3 rotate-180 text-red-600 transition-transform" />
        );
    };

    return (
        <LazyMotion features={domAnimation}>
            <Head title="Cars Database" />

            <m.div
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="flex flex-col gap-8 p-6 lg:p-8"
            >
                {/* Header Section */}
                <m.div
                    variants={itemVariants}
                    className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
                >
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-[#1b1b18] uppercase dark:text-white">
                            CARS{' '}
                            <span className="text-red-600">
                                {t('dash_database')}
                            </span>
                        </h1>
                        <p className="text-sm text-[#1b1b18]/50 dark:text-white/50">
                            Manage registered vehicles and view their service
                            history.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <Button
                            onClick={() => setIsDialogOpen(true)}
                            className="h-12 rounded-2xl bg-red-600 px-6 text-xs font-bold tracking-widest text-white uppercase shadow-lg shadow-red-600/20 transition-all hover:scale-105 hover:bg-red-700 active:scale-95"
                        >
                            <Plus className="mr-2 size-4" />
                            {t('dash_create_new_car', 'Create Car')}
                        </Button>
                    </div>
                </m.div>

                {/* Stats Summary */}
                <m.div
                    variants={itemVariants}
                    className="grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                    <div className="flex items-center gap-4 rounded-3xl border border-[#1b1b18]/5 bg-white p-6 shadow-sm dark:border-white/5 dark:bg-[#121212]">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
                            <Car className="size-6" />
                        </div>
                        <div>
                            <p className="text-xs font-bold tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                                {t('dash_total_vehicles')}
                            </p>
                            <p className="text-2xl font-black text-[#1b1b18] dark:text-white">
                                {totalCars}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 rounded-3xl border border-[#1b1b18]/5 bg-white p-6 shadow-sm dark:border-white/5 dark:bg-[#121212]">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-green-500/10 text-green-600">
                            <Wrench className="size-6" />
                        </div>
                        <div>
                            <p className="text-xs font-bold tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                                {t('dash_serviced_vehicles') ||
                                    'Serviced Vehicles'}
                            </p>
                            <p className="text-2xl font-black text-[#1b1b18] dark:text-white">
                                {carsWithService}
                            </p>
                        </div>
                    </div>
                </m.div>

                {/* Filters & Search */}
                <m.div
                    variants={itemVariants}
                    className="flex flex-col justify-between gap-4 rounded-3xl border border-[#1b1b18]/5 bg-white p-4 shadow-sm md:flex-row md:items-center dark:border-white/5 dark:bg-[#121212]"
                >
                    <div className="relative w-full md:w-96">
                        <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#1b1b18]/30 dark:text-white/30" />
                        <Input
                            placeholder={t('dash_search')}
                            className="h-12 rounded-2xl border-none bg-[#1b1b18]/2 pl-11 uppercase focus-visible:ring-1 focus-visible:ring-red-600/50 dark:bg-white/2"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="h-12 rounded-2xl border-[#1b1b18]/10 px-5 text-[10px] font-bold tracking-widest uppercase dark:border-white/10"
                                >
                                    <ArrowUpDown className="mr-2 size-3" />
                                    {t('dash_sort')}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-48 rounded-2xl border-[#1b1b18]/5 shadow-xl dark:border-white/5"
                            >
                                <DropdownMenuItem
                                    onClick={() =>
                                        setSortConfig({
                                            key: 'date',
                                            direction: 'desc',
                                        })
                                    }
                                    className="cursor-pointer rounded-xl px-4 py-3 text-xs font-bold tracking-widest uppercase"
                                >
                                    {t('dash_sort_date')} ({t('dash_newest')})
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() =>
                                        setSortConfig({
                                            key: 'date',
                                            direction: 'asc',
                                        })
                                    }
                                    className="cursor-pointer rounded-xl px-4 py-3 text-xs font-bold tracking-widest uppercase"
                                >
                                    {t('dash_sort_date')} ({t('dash_oldest')})
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() =>
                                        setSortConfig({
                                            key: 'plate',
                                            direction: 'asc',
                                        })
                                    }
                                    className="cursor-pointer rounded-xl px-4 py-3 text-xs font-bold tracking-widest uppercase"
                                >
                                    No Polisi (A-Z)
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </m.div>

                {/* Cars Table */}
                <m.div variants={itemVariants}>
                    <DataTable>
                        <DataTableInner>
                            <table className="w-full text-left">
                                <DataTableHead>
                                    <tr>
                                        <th
                                            onClick={() => handleSort('plate')}
                                            className="group cursor-pointer px-6 py-5 text-xs font-bold tracking-widest text-[#1b1b18]/40 uppercase transition-colors hover:bg-[#1b1b18]/5 dark:text-white/40"
                                        >
                                            <div className="flex items-center gap-2">
                                                {t(
                                                    'dash_col_vehicle_info',
                                                    'Vehicle Info',
                                                )}{' '}
                                                {getSortIcon('plate')}
                                            </div>
                                        </th>
                                        <th
                                            onClick={() =>
                                                handleSort('customer')
                                            }
                                            className="group cursor-pointer px-6 py-5 text-xs font-bold tracking-widest text-[#1b1b18]/40 uppercase transition-colors hover:bg-[#1b1b18]/5 dark:text-white/40"
                                        >
                                            <div className="flex items-center gap-2">
                                                {t('dash_col_owner', 'Owner')}{' '}
                                                {getSortIcon('customer')}
                                            </div>
                                        </th>
                                        <th className="px-6 py-5 text-xs font-bold tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                                            {t(
                                                'dash_col_service_history',
                                                'Service History',
                                            )}
                                        </th>
                                        <th className="px-6 py-5 text-right text-xs font-bold tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                                            {t('dash_col_actions', 'Actions')}
                                        </th>
                                    </tr>
                                </DataTableHead>
                                <DataTableBody>
                                    {cars.data.length > 0 ? (
                                        cars.data.map((car) => (
                                            <tr
                                                key={car.id}
                                                className="group align-top transition-colors hover:bg-[#1b1b18]/1 dark:hover:bg-white/1"
                                            >
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-10 items-center justify-center rounded-full bg-red-600/10 dark:bg-red-600/20">
                                                            <Car className="size-5 text-red-600" />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-bold text-[#1b1b18] dark:text-white">
                                                                {car.merk}{' '}
                                                                {car.model}
                                                            </span>
                                                            <div className="mt-1 flex items-center gap-2">
                                                                <Badge
                                                                    variant="outline"
                                                                    className="border-red-600/20 font-mono text-[10px] text-red-600 uppercase"
                                                                >
                                                                    {
                                                                        car.no_polisi
                                                                    }
                                                                </Badge>
                                                                {car.tahun && (
                                                                    <span className="text-[10px] text-[#1b1b18]/40 dark:text-white/40">
                                                                        {
                                                                            car.tahun
                                                                        }
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-[#1b1b18] dark:text-white">
                                                            {
                                                                car.pelanggan
                                                                    .nama_pelanggan
                                                            }
                                                        </span>
                                                        <span className="mt-1 text-[10px] text-[#1b1b18]/40 dark:text-white/40">
                                                            {
                                                                car.pelanggan
                                                                    .no_telp
                                                            }
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    {car.services &&
                                                    car.services.length > 0 ? (
                                                        <div className="flex flex-col gap-3">
                                                            {car.services.map(
                                                                (service) => (
                                                                    <div
                                                                        key={
                                                                            service.id
                                                                        }
                                                                        className="rounded-xl border border-[#1b1b18]/5 bg-[#1b1b18]/2 p-3 dark:border-white/5 dark:bg-white/2"
                                                                    >
                                                                        <div className="mb-2 flex items-center justify-between">
                                                                            <span className="flex items-center gap-1 text-xs font-bold tracking-widest text-[#1b1b18]/60 uppercase dark:text-white/60">
                                                                                <Calendar className="size-3" />
                                                                                {new Date(
                                                                                    service.tanggal_service,
                                                                                ).toLocaleDateString(
                                                                                    'id-ID',
                                                                                )}
                                                                            </span>
                                                                            <Badge
                                                                                className={
                                                                                    service.status_service ===
                                                                                    'selesai'
                                                                                        ? 'bg-green-500'
                                                                                        : service.status_service ===
                                                                                            'proses'
                                                                                          ? 'bg-blue-500'
                                                                                          : 'bg-orange-500'
                                                                                }
                                                                            >
                                                                                {
                                                                                    service.status_service
                                                                                }
                                                                            </Badge>
                                                                        </div>
                                                                        <p className="mb-1 text-[11px] font-medium text-[#1b1b18] dark:text-white">
                                                                            Type:{' '}
                                                                            {service.tipe_service
                                                                                .replace(
                                                                                    /_/g,
                                                                                    ' ',
                                                                                )
                                                                                .toUpperCase()}
                                                                        </p>
                                                                        {service.catatan && (
                                                                            <p className="mb-2 text-[10px] text-[#1b1b18]/60 italic dark:text-white/60">
                                                                                "
                                                                                {
                                                                                    service.catatan
                                                                                }

                                                                                "
                                                                            </p>
                                                                        )}
                                                                        <div className="mt-2 flex items-center justify-between border-t border-[#1b1b18]/5 pt-2 dark:border-white/5">
                                                                            <span className="text-[10px] font-bold text-[#1b1b18]/40 uppercase">
                                                                                Total
                                                                            </span>
                                                                            <span className="text-xs font-black text-red-600">
                                                                                {formatCurrency(
                                                                                    service.total_service,
                                                                                )}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-[11px] font-medium text-[#1b1b18]/40 italic dark:text-white/40">
                                                            No service history
                                                            found
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-5 text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <button className="rounded-lg p-2 text-[#1b1b18]/20 transition-all hover:bg-[#1b1b18]/5 hover:text-[#1b1b18] dark:text-white/20 dark:hover:bg-white/5 dark:hover:text-white">
                                                                <MoreHorizontal className="size-4" />
                                                            </button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent
                                                            align="end"
                                                            className="w-48 rounded-2xl border-[#1b1b18]/5 shadow-xl dark:border-white/5"
                                                        >
                                                            <DropdownMenuItem
                                                                onClick={() => {
                                                                    setEditingCar(
                                                                        car,
                                                                    );
                                                                    setIsEditModalOpen(
                                                                        true,
                                                                    );
                                                                }}
                                                                className="cursor-pointer gap-2 p-3 text-xs font-medium"
                                                            >
                                                                <Pencil className="size-3.5" />
                                                                {t(
                                                                    'dash_edit_car',
                                                                    'Edit Car',
                                                                )}
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="px-6 py-20 text-center"
                                            >
                                                <div className="flex flex-col items-center gap-2 opacity-20">
                                                    <Car className="size-12" />
                                                    <p className="text-lg font-black tracking-tighter uppercase">
                                                        No cars found
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </DataTableBody>
                            </table>
                        </DataTableInner>
                        <PaginationBar
                            paginator={cars}
                            onPageChange={goToPage}
                        />
                    </DataTable>
                </m.div>
                <CarCreateModal
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    customers={customers}
                />
                <CarEditModal
                    isOpen={isEditModalOpen}
                    onClose={() => {
                        setIsEditModalOpen(false);
                        setEditingCar(null);
                    }}
                    customers={customers}
                    editingCar={editingCar}
                />
            </m.div>
        </LazyMotion>
    );
}

CarsPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Customers', href: '/admin/customers' },
        { title: 'Cars', href: '/admin/cars' },
    ],
};
