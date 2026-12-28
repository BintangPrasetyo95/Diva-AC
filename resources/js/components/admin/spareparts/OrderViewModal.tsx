import React from 'react';
import { Modal } from '@/components/Modal';
import { useLanguage } from '@/hooks/use-language';

interface OrderItem {
    id_sparepart: number;
    nama_sparepart: string;
    jumlah: number;
    harga_satuan: string;
}

interface Order {
    id: number;
    customer_name: string;
    customer_phone: string;
    address: string;
    tanggal_penjualan: string;
    total_harga: string;
    status: string;
    created_at: string;
    items: OrderItem[];
}

interface OrderViewModalProps {
    isOpen: boolean;
    onClose: () => void;
    order: Order | null;
}

export function OrderViewModal({
    isOpen,
    onClose,
    order,
}: OrderViewModalProps) {
    const { t } = useLanguage();

    if (!order) {
        return null;
    }

    /** The server sends '-' for an empty name, phone or address. */
    const filled = (value: string) =>
        value && value !== '-' ? value : t('ui_not_filled');

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`${t('sell_view_title')} #${order.id}`}
            subtitle={t('sell_view_desc')}
            maxWidthClassName="max-w-md"
        >
            <div className="grid grid-cols-2 gap-4 wrap-anywhere">
                <div>
                    <p className="text-ink-soft">{t('sell_customer_name')}</p>
                    <p className="font-bold">{filled(order.customer_name)}</p>
                </div>
                <div>
                    <p className="text-ink-soft">{t('sell_phone')}</p>
                    <p className="font-bold">{filled(order.customer_phone)}</p>
                </div>
                <div className="col-span-2">
                    <p className="text-ink-soft">{t('sell_address')}</p>
                    <p className="font-bold">{filled(order.address)}</p>
                </div>
                <div className="col-span-2">
                    <p className="text-ink-soft">{t('sell_order_items')}</p>
                    <ul className="mt-2 divide-y divide-line border-t border-line">
                        {order.items.map((item: OrderItem, idx: number) => (
                            <li
                                key={idx}
                                className="flex items-start justify-between gap-4 py-2"
                            >
                                <span>
                                    {item.nama_sparepart} x{item.jumlah}
                                </span>
                                <span className="font-bold">
                                    Rp{' '}
                                    {(
                                        item.jumlah * Number(item.harga_satuan)
                                    ).toLocaleString('id-ID')}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="col-span-2 flex items-center justify-between border-t border-line pt-2">
                    <p className="text-ink-soft">{t('sell_total_price')}</p>
                    <p className="text-lg font-bold">
                        Rp {Number(order.total_harga).toLocaleString('id-ID')}
                    </p>
                </div>
            </div>
        </Modal>
    );
}
