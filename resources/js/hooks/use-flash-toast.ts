import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';
import type { FlashToast } from '@/types/ui';

export function useFlashToast(): void {
    const { t } = useLanguage();

    useEffect(() => {
        return router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash;
            const data = flash?.toast as FlashToast | undefined;

            if (!data) {
                return;
            }

            const message = data.key ? t(data.key, data.message) : data.message;

            toast[data.type](fill(message, data.params ?? {}));
        });
    }, [t]);
}
