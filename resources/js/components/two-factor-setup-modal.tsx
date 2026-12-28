import { useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { CopyButton } from '@/components/admin/ui/CopyButton';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field, FieldError } from '@/components/admin/ui/Field';
import { Modal } from '@/components/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import { confirm } from '@/routes/two-factor';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    requiresConfirmation: boolean;
    qrCodeSvg: string | null;
    manualSetupKey: string | null;
    clearSetupData: () => void;
    fetchSetupData: () => Promise<void>;
    /** Translation keys. */
    errors: string[];
};

/** Connects an app on the phone in two steps: scan the QR code, then type a code. */
export default function TwoFactorSetupModal({
    isOpen,
    onClose,
    requiresConfirmation,
    qrCodeSvg,
    manualSetupKey,
    clearSetupData,
    fetchSetupData,
    errors,
}: Props) {
    const { t } = useLanguage();
    const [isCodeStep, setIsCodeStep] = useState(false);
    const form = useForm({ code: '' });
    const codeInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            fetchSetupData();
        }
    }, [isOpen, fetchSetupData]);

    useEffect(() => {
        if (isCodeStep) {
            codeInput.current?.focus();
        }
    }, [isCodeStep]);

    const goBack = () => {
        setIsCodeStep(false);
        form.reset();
        form.clearErrors();
    };

    const close = () => {
        goBack();
        clearSetupData();
        onClose();
    };

    const sendCode = () =>
        form.post(confirm().url, {
            preserveScroll: true,
            // The server puts the errors of this form in a bag of their own.
            errorBag: 'confirmTwoFactorAuthentication',
            onSuccess: ({ component }) => {
                // Otherwise the server asks for the password first: nothing changed yet.
                if (component === 'settings/security') {
                    toast.success(t('tfa_enabled'));
                    close();
                }
            },
        });

    if (isCodeStep) {
        return (
            <Modal
                isOpen={isOpen}
                onClose={close}
                title={t('tfa_enable')}
                subtitle={t('tfa_step_code')}
                onSubmit={sendCode}
                submitLabel={t('tfa_enable')}
                processing={form.processing}
            >
                <div className="flex flex-col gap-5">
                    <ErrorSummary
                        errors={form.errors}
                        labels={{ code: t('tfa_code') }}
                    />
                    <Field
                        label={t('tfa_code')}
                        required
                        hint={t('tfa_code_hint')}
                        error={form.errors.code}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                ref={codeInput}
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                value={form.data.code}
                                onChange={(e) =>
                                    // The app shows "123 456".
                                    form.setData(
                                        'code',
                                        e.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, OTP_MAX_LENGTH),
                                    )
                                }
                            />
                        )}
                    </Field>
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        className="self-start"
                        disabled={form.processing}
                        onClick={goBack}
                    >
                        <ArrowLeft aria-hidden="true" />
                        {t('tfa_back')}
                    </Button>
                </div>
            </Modal>
        );
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={close}
            title={t('tfa_enable')}
            subtitle={requiresConfirmation ? t('tfa_step_scan') : undefined}
            footer={
                <>
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        onClick={close}
                    >
                        {t('dash_cancel')}
                    </Button>
                    <Button
                        type="button"
                        variant="brand"
                        size="touch"
                        disabled={!manualSetupKey}
                        onClick={() =>
                            requiresConfirmation ? setIsCodeStep(true) : close()
                        }
                    >
                        {t('tfa_next')}
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-5">
                {errors.length > 0 && (
                    <div role="alert" className="flex flex-col gap-2">
                        {errors.map((error) => (
                            <FieldError key={error}>{t(error)}</FieldError>
                        ))}
                        <Button
                            type="button"
                            variant="quiet"
                            size="touch"
                            className="self-start"
                            onClick={fetchSetupData}
                        >
                            {t('tfa_retry')}
                        </Button>
                    </div>
                )}

                {qrCodeSvg && (
                    <>
                        <p>{t('tfa_scan')}</p>
                        {/* White in dark mode too: many apps cannot read an inverted code. */}
                        <div
                            role="img"
                            aria-label={t('tfa_qr')}
                            className="mx-auto aspect-square w-full max-w-56 rounded-xl border border-line bg-white p-3 [&_svg]:size-full"
                            dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
                        />
                    </>
                )}

                {manualSetupKey && (
                    <div className="flex flex-col gap-2">
                        <p>{t('tfa_key')}</p>
                        <p className="rounded-xl bg-soft p-3 font-mono text-lg wrap-anywhere select-all">
                            {manualSetupKey}
                        </p>
                        <CopyButton
                            text={manualSetupKey}
                            label={t('tfa_copy_key')}
                        />
                    </div>
                )}

                {errors.length === 0 && !(qrCodeSvg && manualSetupKey) && (
                    <p role="status" className="flex items-center gap-3">
                        <Loader2 className="size-5 animate-spin" />
                        {t('tfa_loading')}
                    </p>
                )}
            </div>
        </Modal>
    );
}
