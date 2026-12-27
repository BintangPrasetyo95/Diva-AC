import { ConfirmHost } from '@/components/admin/ui/confirm-action';
import { SaveGuard } from '@/components/admin/ui/SaveGuard';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            {children}
            <ConfirmHost />
            <SaveGuard />
        </AppLayoutTemplate>
    );
}
