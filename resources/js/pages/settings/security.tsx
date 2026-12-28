import { Head, router, useForm } from '@inertiajs/react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import { Panel } from '@/components/admin/ui/Panel';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import DeleteUser from '@/components/delete-user';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving } from '@/hooks/use-save-guard';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { edit as editProfile } from '@/routes/profile';
import { edit } from '@/routes/security';
import { disable, enable } from '@/routes/two-factor';

type Props = {
    canManageTwoFactor?: boolean;
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

export default function Security({
    canManageTwoFactor = false,
    requiresConfirmation = false,
    twoFactorEnabled = false,
}: Props) {
    const { t } = useLanguage();

    return (
        <>
            <Head title={t('set_security')} />

            <PasswordPanel />
            {canManageTwoFactor && (
                <TwoFactorPanel
                    requiresConfirmation={requiresConfirmation}
                    twoFactorEnabled={twoFactorEnabled}
                />
            )}
            <DeleteUser />
        </>
    );
}

function PasswordPanel() {
    const { t } = useLanguage();
    const isSaving = useIsSaving();
    const [isShown, setIsShown] = useState(false);
    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const labels = {
        current_password: t('label_current_password'),
        password: t('label_new_password'),
        password_confirmation: t('dash_confirm_password'),
    };

    const save = (event: React.FormEvent) => {
        event.preventDefault();

        if (!processing && !isSaving) {
            // The server sends the message that it is saved.
            put(SecurityController.update().url, {
                preserveScroll: true,
                onSuccess: () => reset(),
            });
        }
    };

    return (
        <Panel title={t('set_password')}>
            <form noValidate onSubmit={save} className="flex flex-col gap-5">
                <ErrorSummary errors={errors} labels={labels} />
                {(Object.keys(labels) as (keyof typeof labels)[]).map(
                    (name) => (
                        <Field
                            key={name}
                            label={labels[name]}
                            required
                            hint={
                                name === 'password'
                                    ? t('ui_password_hint')
                                    : undefined
                            }
                            error={errors[name]}
                        >
                            {(control) => (
                                <Input
                                    {...control}
                                    type={isShown ? 'text' : 'password'}
                                    name={name}
                                    value={data[name]}
                                    onChange={(e) =>
                                        setData(name, e.target.value)
                                    }
                                    autoComplete={
                                        name === 'current_password'
                                            ? 'current-password'
                                            : 'new-password'
                                    }
                                />
                            )}
                        </Field>
                    ),
                )}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex min-h-12 cursor-pointer items-center gap-3">
                        <input
                            type="checkbox"
                            checked={isShown}
                            onChange={(e) => setIsShown(e.target.checked)}
                            className="size-5 accent-red-600"
                        />
                        {t('set_password_show')}
                    </label>
                    <Button
                        type="submit"
                        variant="brand"
                        size="touch"
                        disabled={processing || isSaving}
                        data-test="update-password-button"
                    >
                        {processing && <Loader2 className="animate-spin" />}
                        {processing ? t('dash_saving') : t('set_password')}
                    </Button>
                </div>
            </form>
        </Panel>
    );
}

function TwoFactorPanel({
    requiresConfirmation,
    twoFactorEnabled,
}: {
    requiresConfirmation: boolean;
    twoFactorEnabled: boolean;
}) {
    const { t } = useLanguage();
    const isSaving = useIsSaving();
    const {
        qrCodeSvg,
        manualSetupKey,
        clearSetupData,
        clearTwoFactorAuthData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState(false);
    const prevTwoFactorEnabled = useRef(twoFactorEnabled);

    useEffect(() => {
        if (prevTwoFactorEnabled.current && !twoFactorEnabled) {
            clearTwoFactorAuthData();
        }

        prevTwoFactorEnabled.current = twoFactorEnabled;
    }, [twoFactorEnabled, clearTwoFactorAuthData]);

    const enableTwoFactor = () =>
        router.post(
            enable().url,
            {},
            {
                preserveScroll: true,
                onSuccess: ({ component }) => {
                    // Otherwise the server asks for the password first.
                    if (component === 'settings/security') {
                        setShowSetupModal(true);
                    }
                },
            },
        );

    const disableTwoFactor = () =>
        confirmAction({
            title: t('tfa_disable_title'),
            description: t('tfa_disable_desc'),
            confirmLabel: t('tfa_disable'),
            run: (finish) =>
                router.delete(disable().url, {
                    preserveScroll: true,
                    onSuccess: ({ component }) => {
                        // Otherwise the server asks for the password first: nothing changed yet.
                        if (component === 'settings/security') {
                            toast.success(t('tfa_disabled'));
                        }
                    },
                    onFinish: finish,
                }),
        });

    return (
        <Panel
            title={t('tfa_title')}
            description={t(twoFactorEnabled ? 'tfa_on_desc' : 'tfa_off_desc')}
            aside={
                <StatusBadge tone={twoFactorEnabled ? 'success' : 'neutral'}>
                    {t(twoFactorEnabled ? 'tfa_on' : 'tfa_off')}
                </StatusBadge>
            }
        >
            {twoFactorEnabled ? (
                <>
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        className="self-start border-danger text-danger"
                        onClick={disableTwoFactor}
                    >
                        {t('tfa_disable')}
                    </Button>
                    <TwoFactorRecoveryCodes
                        recoveryCodesList={recoveryCodesList}
                        fetchRecoveryCodes={fetchRecoveryCodes}
                        errors={errors}
                    />
                </>
            ) : (
                <Button
                    type="button"
                    variant="quiet"
                    size="touch"
                    className="self-start"
                    disabled={isSaving}
                    onClick={enableTwoFactor}
                >
                    <ShieldCheck aria-hidden="true" />
                    {t('tfa_enable')}
                </Button>
            )}

            <TwoFactorSetupModal
                isOpen={showSetupModal}
                onClose={() => setShowSetupModal(false)}
                requiresConfirmation={requiresConfirmation}
                qrCodeSvg={qrCodeSvg}
                manualSetupKey={manualSetupKey}
                clearSetupData={clearSetupData}
                fetchSetupData={fetchSetupData}
                errors={errors}
            />
        </Panel>
    );
}

Security.layout = {
    breadcrumbs: [
        { title: 'nav_account_settings', href: editProfile() },
        { title: 'set_security', href: edit() },
    ],
};
