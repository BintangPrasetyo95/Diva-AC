import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import { useLanguage } from '@/hooks/use-language';

/** Copies `text` and says whether that worked: some browsers do not allow it. */
export function CopyButton({ text, label }: { text: string; label: string }) {
    const { t } = useLanguage();
    const [, copy] = useClipboard();

    return (
        <Button
            type="button"
            variant="quiet"
            size="touch"
            className="self-start"
            onClick={async () => {
                if (await copy(text)) {
                    toast.success(t('tfa_copied'));
                } else {
                    toast.error(t('tfa_copy_failed'));
                }
            }}
        >
            <Copy aria-hidden="true" />
            {label}
        </Button>
    );
}
