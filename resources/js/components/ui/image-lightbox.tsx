import React, { useState } from 'react';
import { Modal } from '@/components/Modal';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';

/** A small photo that opens large in a dialog. For the admin pages. */
export function ImageLightbox({ src, name }: { src: string; name: string }) {
    const { t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                aria-label={fill(t('inv_photo_open'), { name })}
                onClick={() => setIsOpen(true)}
                className="shrink-0 cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
                <img
                    src={src}
                    alt=""
                    className="size-12 rounded-lg object-cover"
                />
            </button>
            <Modal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                title={name}
                maxWidthClassName="max-w-3xl"
            >
                <img
                    src={src}
                    alt={name}
                    className="mx-auto max-h-[75dvh] rounded-xl object-contain"
                />
            </Modal>
        </>
    );
}
