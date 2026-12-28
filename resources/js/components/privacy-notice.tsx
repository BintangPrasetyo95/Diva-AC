import { useLanguage } from '@/hooks/use-language';

/** One-line consent notice linking to the privacy policy; shown next to forms that collect personal data. */
export default function PrivacyNotice({
    className = '',
}: {
    className?: string;
}) {
    const { t } = useLanguage();

    return (
        <p className={`text-center text-xs text-muted-foreground ${className}`}>
            {t('privacy_consent_prefix')}{' '}
            <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 transition-colors hover:text-red-600"
            >
                {t('privacy_link_text')}
            </a>
            .
        </p>
    );
}
