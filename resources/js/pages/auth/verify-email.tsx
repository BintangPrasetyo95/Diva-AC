// Components
import { Form, Head, usePage } from '@inertiajs/react';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useLanguage } from '@/hooks/use-language';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';

export default function VerifyEmail({
    status,
    mailFailed,
}: {
    status?: string;
    mailFailed: boolean;
}) {
    const { t } = useLanguage();
    const { auth } = usePage().props;

    return (
        <>
            <Head title={t('auth_verify_title')} />

            {mailFailed ? (
                <div className="mb-4 text-center text-sm font-medium text-red-600">
                    {t('auth_verify_mail_failed')}
                </div>
            ) : (
                status === 'verification-link-sent' && (
                    <div className="mb-4 text-center text-sm font-medium text-green-600">
                        {t('auth_verify_sent')}
                    </div>
                )
            )}

            <p className="mb-4 text-center text-sm">
                {t('auth_verify_your_email')} <strong>{auth.user.email}</strong>
                <br />
                <TextLink href={edit()}>
                    {t('auth_verify_change_email')}
                </TextLink>
            </p>

            <Form {...send.form()} className="space-y-6 text-center">
                {({ processing }) => (
                    <>
                        <Button disabled={processing} variant="secondary">
                            {processing && <Spinner />}
                            {t('auth_verify_resend')}
                        </Button>

                        <TextLink
                            href={logout()}
                            className="mx-auto block text-sm"
                        >
                            {t('auth_logout') || 'Log out'}
                        </TextLink>
                    </>
                )}
            </Form>
        </>
    );
}

VerifyEmail.layout = {
    title: 'auth_verify_title',
    description: 'auth_verify_description',
};
