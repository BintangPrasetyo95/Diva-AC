import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useLanguage } from '@/hooks/use-language';
import { translateError } from '@/lib/form-error';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    const { t } = useLanguage();

    return (
        <>
            <Head title={t('auth_confirm_title')} />

            <Form {...store.form()} resetOnSuccess={['password']}>
                {({ processing, errors }) => (
                    <div className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="password">
                                {t('label_password') || 'Password'}
                            </Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                placeholder={
                                    t('placeholder_password') || 'Password'
                                }
                                autoComplete="current-password"
                                autoFocus
                            />

                            <InputError
                                message={translateError(
                                    errors.password ?? '',
                                    t,
                                )}
                            />
                        </div>

                        <div className="flex items-center">
                            <Button
                                className="w-full"
                                disabled={processing}
                                data-test="confirm-password-button"
                            >
                                {processing && <Spinner />}
                                {t('auth_confirm_button')}
                            </Button>
                        </div>
                    </div>
                )}
            </Form>
        </>
    );
}

ConfirmPassword.layout = {
    title: 'auth_confirm_title',
    description: 'auth_confirm_description',
};
