import { Loader2 } from 'lucide-react';
import React from 'react';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { useLeaveGuard } from '@/hooks/use-leave-guard';
import { useIsSaving } from '@/hooks/use-save-guard';

interface PageFormProps {
    onSubmit: () => void;
    isDirty: boolean;
    processing: boolean;
    errors: Partial<Record<string, string>>;
    /** Field name => the label shown on screen. */
    labels: Record<string, string>;
    /** The verb on the Save button, when it is not "Simpan". */
    submitLabel?: string;
    children: React.ReactNode;
}

const NO_ERRORS = {};

/**
 * A long form on a page of its own (in a ListPage). Save stays in view at the bottom,
 * and leaving with unsaved changes asks first. See docs/admin-ux.md.
 */
export function PageForm({
    onSubmit,
    isDirty,
    processing,
    errors,
    labels,
    submitLabel,
    children,
}: PageFormProps) {
    const { t } = useLanguage();
    const isSaving = useIsSaving();
    useLeaveGuard(isDirty);

    return (
        <form
            noValidate
            onSubmit={(event) => {
                event.preventDefault();

                if (!processing && !isSaving) {
                    onSubmit();
                }
            }}
            className="flex flex-col gap-4 sm:gap-6"
        >
            {/* After the answer: a field cannot get the focus while the form is inert. */}
            <ErrorSummary
                errors={processing ? NO_ERRORS : errors}
                labels={labels}
            />
            {/* The answer replaces what would be typed meanwhile. */}
            <div inert={processing} className="flex flex-col gap-4 sm:gap-6">
                {children}
            </div>
            <div
                data-save-bar
                className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-wrap items-center justify-end gap-x-6 gap-y-2 border-t border-line bg-panel px-4 py-3 max-sm:*:flex-auto sm:-mx-6 sm:-mb-6 sm:px-6 lg:-mx-8 lg:-mb-8 lg:px-8"
            >
                {isDirty && !processing && (
                    <p className="font-semibold max-sm:text-center">
                        {t('lsv_unsaved')}
                    </p>
                )}
                <Button
                    type="submit"
                    variant="brand"
                    size="touch"
                    disabled={processing || isSaving}
                >
                    {processing && <Loader2 className="animate-spin" />}
                    {processing
                        ? t('dash_saving')
                        : (submitLabel ?? t('ui_save'))}
                </Button>
            </div>
        </form>
    );
}
