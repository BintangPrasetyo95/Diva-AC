import { Upload } from 'lucide-react';
import React from 'react';
import type { FieldControl } from '@/components/admin/ui/Field';
import { useLanguage } from '@/hooks/use-language';
import { cn } from '@/lib/utils';

interface FileInputProps extends FieldControl {
    file: File | null;
    onChange: (file: File) => void;
    accept?: string;
}

/** File picker in the chosen language; the browser's own button is not translated. */
export function FileInput({
    file,
    onChange,
    accept = 'image/*',
    className,
    ...control
}: FileInputProps) {
    const { t } = useLanguage();

    return (
        <div className="relative">
            <input
                {...control}
                type="file"
                accept={accept}
                className="peer sr-only"
                onChange={(e) => {
                    const chosen = e.target.files?.[0];

                    if (chosen) {
                        onChange(chosen);
                    }
                }}
            />
            <label
                htmlFor={control.id}
                className={cn(
                    className,
                    'flex h-auto min-h-12 cursor-pointer items-center gap-3 border-dashed peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-aria-invalid:border-2 peer-aria-invalid:border-danger hover:bg-soft',
                )}
            >
                <Upload aria-hidden="true" className="size-5 shrink-0" />
                <span className="min-w-0 wrap-anywhere">
                    {file
                        ? `${file.name} (${t('ui_file_change')})`
                        : t('ui_file_choose')}
                </span>
            </label>
        </div>
    );
}
