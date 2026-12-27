import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { useLanguage } from '@/hooks/use-language';
import type { Service } from '@/types/admin';

const TONES = {
    antri: 'warning',
    proses: 'info',
    selesai: 'success',
    batal: 'neutral',
} as const;

/** The status of a service, with the same word and colour in every list. */
export function ServiceStatusBadge({
    status,
}: {
    status: Service['status_service'];
}) {
    const { t } = useLanguage();

    return (
        <StatusBadge tone={TONES[status] ?? 'neutral'}>
            {t(`svc_status_${status}`, status)}
        </StatusBadge>
    );
}
