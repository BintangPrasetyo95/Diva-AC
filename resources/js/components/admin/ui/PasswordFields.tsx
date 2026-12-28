import React from 'react';
import { Field } from '@/components/admin/ui/Field';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';

interface PasswordFieldsProps {
    data: { password: string; password_confirmation: string };
    onChange: (
        field: 'password' | 'password_confirmation',
        value: string,
    ) => void;
    error?: string;
    required: boolean;
    /** What happens when it stays empty. */
    hint?: string;
}

/** A new password, typed twice. */
export function PasswordFields({
    data,
    onChange,
    error,
    required,
    hint,
}: PasswordFieldsProps) {
    const { t } = useLanguage();

    return (
        <>
            <Field
                label={t('dash_password')}
                required={required}
                hint={
                    <>
                        {hint} {t('ui_password_hint')}
                    </>
                }
                error={error}
            >
                {(control) => (
                    <Input
                        {...control}
                        type="password"
                        value={data.password}
                        onChange={(e) => onChange('password', e.target.value)}
                        autoComplete="new-password"
                    />
                )}
            </Field>
            <Field label={t('dash_confirm_password')} required={required}>
                {(control) => (
                    <Input
                        {...control}
                        type="password"
                        value={data.password_confirmation}
                        onChange={(e) =>
                            onChange('password_confirmation', e.target.value)
                        }
                        autoComplete="new-password"
                    />
                )}
            </Field>
        </>
    );
}
