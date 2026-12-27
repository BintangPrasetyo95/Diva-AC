import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import { Panel } from '@/components/admin/ui/Panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving } from '@/hooks/use-save-guard';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';

export default function Profile({
    mustVerifyEmail,
    status,
    mailFailed,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    mailFailed: boolean;
}) {
    const { t } = useLanguage();
    const { user } = usePage().props.auth;
    const isSaving = useIsSaving();
    const { data, setData, patch, processing, errors } = useForm({
        name: user.name,
        username: (user.username as string | null) ?? '',
        no_telp: (user.no_telp as string | null) ?? '',
        email: user.email,
    });

    const fields = {
        name: { label: t('dash_full_name'), autoComplete: 'name' },
        username: {
            label: t('auth_username'),
            hint: t('usr_username_hint'),
            autoComplete: 'username',
        },
        no_telp: {
            label: t('dash_phone_number'),
            type: 'tel',
            autoComplete: 'tel',
        },
        email: {
            label: t('dash_email'),
            hint: t('set_email_hint'),
            type: 'email',
            autoComplete: 'email',
        },
    };
    const names = Object.keys(fields) as (keyof typeof fields)[];

    const save = (event: React.FormEvent) => {
        event.preventDefault();

        if (!processing && !isSaving) {
            // The server sends the message that it is saved.
            patch(ProfileController.update().url, { preserveScroll: true });
        }
    };

    return (
        <>
            <Head title={t('set_profile')} />

            {mustVerifyEmail && user.email_verified_at === null && (
                <Panel title={t('profile_unverified')}>
                    <div role="status">
                        {mailFailed ? (
                            <p className="font-medium text-danger">
                                {t('auth_verify_mail_failed')}
                            </p>
                        ) : (
                            status === 'verification-link-sent' && (
                                <p>{t('auth_verify_sent')}</p>
                            )
                        )}
                    </div>
                    <Button
                        variant="quiet"
                        size="touch"
                        className="self-start"
                        disabled={isSaving}
                        asChild
                    >
                        <Link href={send()} as="button">
                            {t('auth_verify_resend')}
                        </Link>
                    </Button>
                </Panel>
            )}

            <Panel title={t('set_profile')} description={t('set_profile_desc')}>
                <form
                    noValidate
                    onSubmit={save}
                    className="flex flex-col gap-5"
                >
                    <ErrorSummary
                        errors={errors}
                        labels={Object.fromEntries(
                            names.map((name) => [name, fields[name].label]),
                        )}
                    />
                    {names.map((name) => {
                        const { label, hint, ...input } = {
                            hint: undefined,
                            ...fields[name],
                        };

                        return (
                            <Field
                                key={name}
                                label={label}
                                required
                                hint={hint}
                                error={errors[name]}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        {...input}
                                        name={name}
                                        value={data[name]}
                                        onChange={(e) =>
                                            setData(name, e.target.value)
                                        }
                                    />
                                )}
                            </Field>
                        );
                    })}
                    <Button
                        type="submit"
                        variant="brand"
                        size="touch"
                        className="sm:self-end"
                        disabled={processing || isSaving}
                        data-test="update-profile-button"
                    >
                        {processing && <Loader2 className="animate-spin" />}
                        {processing ? t('dash_saving') : t('ui_save')}
                    </Button>
                </form>
            </Panel>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        { title: 'nav_account_settings', href: edit() },
        { title: 'set_profile', href: edit() },
    ],
};
