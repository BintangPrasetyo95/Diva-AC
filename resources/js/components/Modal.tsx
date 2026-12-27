import { m, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import React from 'react';
import { useLanguage } from '@/hooks/use-language';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    children: React.ReactNode;
    maxWidthClassName?: string; // defaults to 'max-w-md'
    isDirty?: boolean;
}

export function Modal({
    isOpen,
    onClose,
    title,
    subtitle,
    children,
    maxWidthClassName = 'max-w-md',
    isDirty = false,
}: ModalProps) {
    const { t } = useLanguage();

    const handleClose = () => {
        if (isDirty) {
            if (
                window.confirm(
                    t('confirm_unsaved_changes') ||
                        'Anda memiliki perubahan yang belum disimpan. Yakin ingin menutup?',
                )
            ) {
                onClose();
            }
        } else {
            onClose();
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <m.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="absolute inset-0 bg-[#1b1b18]/80 backdrop-blur-sm"
                    />

                    {/* Modal Content Container */}
                    <m.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{
                            type: 'spring',
                            damping: 25,
                            stiffness: 350,
                        }}
                        className={`custom-scrollbar relative max-h-[90vh] w-full ${maxWidthClassName} overflow-y-auto rounded-4xl bg-white p-8 shadow-2xl dark:bg-[#121212]`}
                    >
                        {/* Header */}
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-2xl font-black tracking-tight text-[#1b1b18] uppercase dark:text-white">
                                    {title}
                                </h2>
                                {subtitle && (
                                    <p className="text-xs text-[#1b1b18]/40 dark:text-white/40">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={handleClose}
                                className="rounded-full p-2 text-[#1b1b18]/40 transition-colors hover:bg-[#1b1b18]/5 focus:outline-none dark:text-white/40 dark:hover:bg-white/5"
                            >
                                <X className="size-6" />
                            </button>
                        </div>

                        {/* Body */}
                        {children}
                    </m.div>
                </div>
            )}
        </AnimatePresence>
    );
}
