import { router } from '@inertiajs/react';
import { Eye, EyeOff, Loader2, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { CopyButton } from '@/components/admin/ui/CopyButton';
import { FieldError } from '@/components/admin/ui/Field';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { regenerateRecoveryCodes } from '@/routes/two-factor';

type Props = {
    recoveryCodesList: string[];
    fetchRecoveryCodes: () => Promise<void>;
    /** Translation keys. */
    errors: string[];
};

export default function TwoFactorRecoveryCodes({
    recoveryCodesList,
    fetchRecoveryCodes,
    errors,
}: Props) {
    const { t } = useLanguage();
    const [isShown, setIsShown] = useState(false);

    useEffect(() => {
        fetchRecoveryCodes();
    }, [fetchRecoveryCodes]);

    const renewCodes = () =>
        confirmAction({
            title: t('tfa_renew_title'),
            description: t('tfa_renew_desc'),
            confirmLabel: t('tfa_renew'),
            run: (finish) =>
                router.post(
                    regenerateRecoveryCodes().url,
                    {},
                    {
                        preserveScroll: true,
                        onSuccess: ({ component }) => {
                            // Otherwise the server asks for the password first: nothing changed yet.
                            if (component === 'settings/security') {
                                toast.success(t('tfa_renewed'));
                            }
                        },
                        onFinish: () => {
                            finish();
                            // Also without an answer: old codes on screen may not work any more.
                            fetchRecoveryCodes();
                        },
                    },
                ),
        });

    const Icon = isShown ? EyeOff : Eye;

    return (
        <section className="flex flex-col gap-3 border-t border-line pt-4">
            <div>
                <h3 className="text-lg font-bold">{t('tfa_codes')}</h3>
                <p className="text-ink-soft">{t('tfa_codes_desc')}</p>
            </div>
            <Button
                type="button"
                variant="quiet"
                size="touch"
                className="self-start"
                aria-expanded={isShown}
                onClick={() => setIsShown(!isShown)}
            >
                <Icon aria-hidden="true" />
                {t(isShown ? 'tfa_codes_hide' : 'tfa_codes_show')}
            </Button>

            {isShown &&
                (errors.length > 0 ? (
                    <div role="alert" className="flex flex-col gap-2">
                        {errors.map((error) => (
                            <FieldError key={error}>{t(error)}</FieldError>
                        ))}
                        <Button
                            type="button"
                            variant="quiet"
                            size="touch"
                            className="self-start"
                            onClick={fetchRecoveryCodes}
                        >
                            {t('tfa_retry')}
                        </Button>
                    </div>
                ) : recoveryCodesList.length > 0 ? (
                    <>
                        <ul
                            aria-label={t('tfa_codes')}
                            className="grid gap-x-6 gap-y-2 rounded-xl bg-soft p-4 font-mono text-base sm:grid-cols-2"
                        >
                            {recoveryCodesList.map((code) => (
                                <li key={code} className="wrap-anywhere">
                                    {code}
                                </li>
                            ))}
                        </ul>
                        <div className="flex flex-wrap gap-2">
                            <CopyButton
                                text={recoveryCodesList.join('\n')}
                                label={t('tfa_codes_copy')}
                            />
                            <Button
                                type="button"
                                variant="quiet"
                                size="touch"
                                onClick={renewCodes}
                            >
                                <RefreshCw aria-hidden="true" />
                                {t('tfa_renew')}
                            </Button>
                        </div>
                    </>
                ) : (
                    <p role="status" className="flex items-center gap-3">
                        <Loader2 className="size-5 animate-spin" />
                        {t('tfa_loading')}
                    </p>
                ))}
        </section>
    );
}
