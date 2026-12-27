import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import Heading from '@/components/heading';
import { Modal } from '@/components/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';

export default function DeleteUser() {
    const { t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const {
        data,
        setData,
        delete: destroy,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm({ password: '' });

    const close = () => {
        setIsOpen(false);
        reset();
        clearErrors();
    };

    const deleteAccount = () =>
        destroy(ProfileController.destroy().url, {
            preserveScroll: true,
            onSuccess: ({ component }) => {
                // An unverified email address leads to the verify page: nothing is deleted.
                if (!component.startsWith('auth/')) {
                    toast.success(t('own_deleted'));
                }
            },
        });

    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title={t('own_delete')}
                description={t('own_delete_intro')}
            />
            <Button
                type="button"
                variant="quiet"
                size="touch"
                className="border-danger text-danger"
                onClick={() => setIsOpen(true)}
                data-test="delete-user-button"
            >
                {t('own_delete')}
            </Button>

            <Modal
                isOpen={isOpen}
                onClose={close}
                title={t('own_delete_title')}
                onSubmit={deleteAccount}
                submitLabel={t('own_delete')}
                processing={processing}
            >
                <div className="space-y-5">
                    <ErrorSummary
                        errors={errors}
                        labels={{ password: t('dash_password') }}
                    />
                    <p className="text-base">{t('own_delete_desc')}</p>
                    <Field
                        label={t('dash_password')}
                        required
                        hint={t('own_delete_password_hint')}
                        error={errors.password}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                type="password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                autoComplete="current-password"
                            />
                        )}
                    </Field>
                </div>
            </Modal>
        </div>
    );
}
