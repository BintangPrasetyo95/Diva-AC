import { Download, Printer, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import type { RowAction } from '@/components/admin/ui/DataList';

/** Whether this browser can share a PDF, asked before spending time on making one. */
function canSharePdf(): boolean {
    const file = new File([], 'invoice.pdf', { type: 'application/pdf' });

    return navigator.canShare?.({ files: [file] }) ?? false;
}

/** Print, download and share the invoice: the same three row actions in every list. */
export function invoiceActions(
    type: 'service' | 'sparepart',
    data: { id: number },
    t: (key: string) => string,
): RowAction[] {
    const id = `invoice-${type}-${data.id}`;

    const run = async (task: 'download' | 'share') => {
        if (task === 'share' && !canSharePdf()) {
            toast.error(t('invoice_share_unsupported'), { id });

            return;
        }

        toast.loading(t('invoice_preparing'), { id });

        try {
            const { downloadInvoicePdf, shareInvoicePdf } =
                await import('@/lib/downloadInvoice');

            if (task === 'share') {
                await shareInvoicePdf(type, data);
                toast.dismiss(id);
            } else {
                await downloadInvoicePdf(type, data);
                toast.success(t('invoice_downloaded'), { id });
            }
        } catch (error) {
            // The person closed the share menu: nothing went wrong.
            if (error instanceof Error && error.name === 'AbortError') {
                toast.dismiss(id);

                return;
            }

            console.error('Invoice error:', error);
            toast.error(t('invoice_failed'), { id });
        }
    };

    return [
        {
            label: t('invoice_print'),
            icon: Printer,
            href: `/admin/invoice?type=${type}&id=${data.id}`,
            newTab: true,
        },
        {
            label: t('invoice_download'),
            icon: Download,
            onSelect: () => run('download'),
        },
        {
            label: t('invoice_share'),
            icon: Share2,
            onSelect: () => run('share'),
        },
    ];
}
