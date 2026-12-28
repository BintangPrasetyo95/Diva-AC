import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';

type Settings = {
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    whatsapp?: string | null;
    address?: string | null;
} | null;

type Section = { title: string; body?: string[]; list?: string[] };

const UPDATED = '2026-12-21';

const content: Record<
    'id' | 'en',
    {
        title: string;
        updated: string;
        back: string;
        intro: (name: string) => string;
        contactTitle: string;
        contactIntro: string;
        sections: Section[];
    }
> = {
    id: {
        title: 'Kebijakan Privasi',
        updated: 'Terakhir diperbarui',
        back: 'Kembali',
        intro: (name) =>
            `${name} menghargai data pribadi Anda. Kebijakan ini menjelaskan data apa yang kami kumpulkan melalui situs ini, untuk apa digunakan, dengan siapa dibagikan, dan hak Anda atas data tersebut, sesuai dengan Undang-Undang Pelindungan Data Pribadi (UU No. 27 Tahun 2022).`,
        contactTitle: 'Hubungi kami',
        contactIntro:
            'Untuk meminta akses, perbaikan, atau penghapusan data Anda, atau menarik persetujuan, hubungi kami melalui:',
        sections: [
            {
                title: '1. Data yang kami kumpulkan',
                list: [
                    'Akun: nama, username, alamat email, nomor telepon, dan kata sandi (disimpan dalam bentuk terenkripsi/hash). Jika Anda mengaktifkan autentikasi dua langkah, data pendukungnya juga disimpan.',
                    'Booking servis: nama, nomor telepon, tanggal yang dipilih, dan catatan yang Anda tulis.',
                    'Pemesanan suku cadang: nama, nomor telepon, dan alamat pengiriman.',
                    'Data kendaraan dan servis: nomor polisi, merek dan model kendaraan, riwayat servis, suku cadang yang dipakai, dan faktur.',
                    'Data teknis: alamat IP dan informasi peramban yang diproses saat Anda menggunakan situs dan formulir, serta cookie yang dibutuhkan agar situs berfungsi.',
                ],
            },
            {
                title: '2. Untuk apa data digunakan',
                list: [
                    'Membuat dan mengelola akun Anda, serta memverifikasi email dan mengatur ulang kata sandi.',
                    'Memproses booking servis dan pesanan suku cadang, serta menghubungi Anda terkait keduanya (misalnya melalui telepon atau WhatsApp).',
                    'Mencatat riwayat servis, menerbitkan faktur, dan menyusun laporan internal bengkel.',
                    'Mencegah penyalahgunaan dan spam pada formulir.',
                ],
            },
            {
                title: '3. Dasar pemrosesan',
                body: [
                    'Kami memproses data Anda berdasarkan persetujuan Anda (saat mendaftar atau mengirim formulir), untuk melaksanakan layanan yang Anda minta, dan untuk memenuhi kewajiban hukum. Anda dapat menarik persetujuan kapan saja; penarikan tidak memengaruhi pemrosesan yang sudah dilakukan sebelumnya.',
                ],
            },
            {
                title: '4. Pihak ketiga',
                body: [
                    'Kami tidak menjual data pribadi Anda. Beberapa layanan pihak ketiga ikut menerima data teknis agar situs berfungsi:',
                ],
                list: [
                    'Cloudflare Turnstile (CAPTCHA) pada formulir tertentu: menerima alamat IP dan informasi peramban untuk membedakan manusia dari bot.',
                    'Google (Google Drive): gambar situs ditampilkan dari server Google, sehingga alamat IP Anda terlihat oleh Google saat gambar dimuat.',
                    'Bunny Fonts: font situs dimuat dari bunny.net, sehingga alamat IP Anda terlihat oleh penyedia tersebut.',
                    'Penyedia layanan email: mengirim email verifikasi dan atur ulang kata sandi ke alamat email Anda.',
                    'Penyedia hosting dan server basis data tempat data disimpan.',
                    'Tautan WhatsApp, Instagram, dan Facebook hanya membuka layanan tersebut jika Anda mengkliknya; kebijakan privasi mereka berlaku saat itu.',
                ],
            },
            {
                title: '5. Cookie',
                body: [
                    'Kami hanya menggunakan cookie yang diperlukan agar situs berfungsi: sesi login, perlindungan keamanan (CSRF), dan preferensi tampilan/bahasa yang disimpan di peramban Anda. Kami tidak menggunakan cookie iklan atau pelacakan.',
                ],
            },
            {
                title: '6. Lama penyimpanan',
                body: [
                    'Kami menyimpan data selama diperlukan untuk menyediakan layanan, menyimpan riwayat servis dan faktur, serta memenuhi kewajiban hukum dan pembukuan. Setelah itu, data dihapus atau dianonimkan.',
                ],
            },
            {
                title: '7. Hak Anda',
                list: [
                    'Mengakses dan memperoleh salinan data pribadi Anda.',
                    'Memperbaiki data yang tidak akurat.',
                    'Meminta penghapusan atau pemusnahan data Anda, sepanjang tidak bertentangan dengan kewajiban hukum kami.',
                    'Menarik persetujuan dan membatasi atau menolak pemrosesan tertentu.',
                ],
            },
            {
                title: '8. Keamanan',
                body: [
                    'Kata sandi disimpan dalam bentuk hash, sambungan ke situs dienkripsi (HTTPS), dan akses ke data pelanggan dibatasi untuk staf yang berwenang. Tidak ada sistem yang sepenuhnya bebas risiko, namun kami berupaya menjaga data Anda dengan wajar.',
                ],
            },
            {
                title: '9. Perubahan kebijakan',
                body: [
                    'Kebijakan ini dapat diperbarui. Tanggal pembaruan terakhir tercantum di bagian atas halaman ini.',
                ],
            },
        ],
    },
    en: {
        title: 'Privacy Policy',
        updated: 'Last updated',
        back: 'Back',
        intro: (name) =>
            `${name} respects your personal data. This policy explains what data we collect through this site, what we use it for, who it is shared with, and your rights over it, in line with Indonesia's Personal Data Protection Law (Law No. 27 of 2022).`,
        contactTitle: 'Contact us',
        contactIntro:
            'To request access to, correction or deletion of your data, or to withdraw consent, contact us at:',
        sections: [
            {
                title: '1. Data we collect',
                list: [
                    'Account: name, username, email address, phone number and password (stored hashed). If you enable two-factor authentication, its supporting data is stored too.',
                    'Service bookings: name, phone number, the date you choose and any notes you write.',
                    'Sparepart orders: name, phone number and delivery address.',
                    'Vehicle and service records: license plate, vehicle make and model, service history, parts used and invoices.',
                    'Technical data: IP address and browser information processed when you use the site and its forms, plus cookies needed for the site to work.',
                ],
            },
            {
                title: '2. What we use it for',
                list: [
                    'Creating and managing your account, verifying your email and resetting your password.',
                    'Processing service bookings and sparepart orders, and contacting you about them (for example by phone or WhatsApp).',
                    'Keeping service history, issuing invoices and preparing the workshop’s internal reports.',
                    'Preventing abuse and spam on forms.',
                ],
            },
            {
                title: '3. Basis for processing',
                body: [
                    'We process your data based on your consent (when you register or submit a form), to deliver the service you asked for, and to meet legal obligations. You can withdraw consent at any time; withdrawal does not affect processing already carried out.',
                ],
            },
            {
                title: '4. Third parties',
                body: [
                    'We do not sell your personal data. Some third-party services receive technical data so the site can work:',
                ],
                list: [
                    'Cloudflare Turnstile (CAPTCHA) on certain forms: receives your IP address and browser information to tell humans from bots.',
                    'Google (Google Drive): site images are served from Google’s servers, so Google can see your IP address when they load.',
                    'Bunny Fonts: site fonts load from bunny.net, so that provider can see your IP address.',
                    'Email service provider: sends verification and password-reset emails to your address.',
                    'The hosting and database provider where data is stored.',
                    'WhatsApp, Instagram and Facebook links only open those services if you click them; their own privacy policies apply from then on.',
                ],
            },
            {
                title: '5. Cookies',
                body: [
                    'We only use cookies the site needs to function: your login session, security protection (CSRF) and your display/language preference stored in your browser. We do not use advertising or tracking cookies.',
                ],
            },
            {
                title: '6. How long we keep data',
                body: [
                    'We keep data for as long as needed to provide the service, keep service history and invoices, and meet legal and accounting obligations. After that it is deleted or anonymised.',
                ],
            },
            {
                title: '7. Your rights',
                list: [
                    'Access your personal data and get a copy.',
                    'Correct inaccurate data.',
                    'Ask for your data to be deleted or destroyed, where this does not conflict with our legal obligations.',
                    'Withdraw consent and restrict or object to certain processing.',
                ],
            },
            {
                title: '8. Security',
                body: [
                    'Passwords are stored hashed, connections to the site are encrypted (HTTPS), and access to customer data is limited to authorised staff. No system is risk-free, but we take reasonable care to protect your data.',
                ],
            },
            {
                title: '9. Changes to this policy',
                body: [
                    'We may update this policy. The date of the latest update is shown at the top of this page.',
                ],
            },
        ],
    },
};

export default function Privacy({ settings }: { settings: Settings }) {
    const { language, setLanguage } = useLanguage();
    const c = content[language];
    const name = settings?.name || 'Diva AC';

    const contacts = [
        settings?.email && { label: 'Email', value: settings.email },
        settings?.phone && {
            label: language === 'id' ? 'Telepon' : 'Phone',
            value: settings.phone,
        },
        settings?.whatsapp && { label: 'WhatsApp', value: settings.whatsapp },
        settings?.address && {
            label: language === 'id' ? 'Alamat' : 'Address',
            value: settings.address,
        },
    ].filter(Boolean) as { label: string; value: string }[];

    return (
        <>
            <Head title={`${c.title} - ${name}`} />
            <div className="min-h-screen bg-white text-[#1b1b18] dark:bg-[#0a0a0a] dark:text-white">
                <div className="mx-auto max-w-3xl px-6 py-10">
                    <div className="mb-10 flex items-center justify-between">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm font-medium text-[#1b1b18]/60 transition-colors hover:text-red-600 dark:text-white/60"
                        >
                            <ArrowLeft className="size-4" />
                            {c.back}
                        </Link>
                        <div className="flex gap-1 text-xs font-bold">
                            {(['id', 'en'] as const).map((lng) => (
                                <button
                                    key={lng}
                                    type="button"
                                    onClick={() => setLanguage(lng)}
                                    aria-pressed={language === lng}
                                    className={`rounded-md px-2.5 py-1 uppercase transition-colors ${
                                        language === lng
                                            ? 'bg-red-600 text-white'
                                            : 'text-[#1b1b18]/60 hover:text-red-600 dark:text-white/60'
                                    }`}
                                >
                                    {lng}
                                </button>
                            ))}
                        </div>
                    </div>

                    <h1 className="text-3xl font-bold">{c.title}</h1>
                    <p className="mt-2 text-sm text-[#1b1b18]/50 dark:text-white/50">
                        {c.updated}: {UPDATED}
                    </p>
                    <p className="mt-6 leading-relaxed text-[#1b1b18]/80 dark:text-white/80">
                        {c.intro(name)}
                    </p>

                    {c.sections.map((section) => (
                        <section key={section.title} className="mt-8">
                            <h2 className="text-lg font-bold">
                                {section.title}
                            </h2>
                            {section.body?.map((p) => (
                                <p
                                    key={p}
                                    className="mt-2 leading-relaxed text-[#1b1b18]/80 dark:text-white/80"
                                >
                                    {p}
                                </p>
                            ))}
                            {section.list && (
                                <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-[#1b1b18]/80 dark:text-white/80">
                                    {section.list.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}

                    <section className="mt-10 rounded-2xl border border-[#1b1b18]/10 p-6 dark:border-white/10">
                        <h2 className="text-lg font-bold">{c.contactTitle}</h2>
                        <p className="mt-2 text-[#1b1b18]/80 dark:text-white/80">
                            {c.contactIntro}
                        </p>
                        <ul className="mt-3 space-y-1 text-sm">
                            <li className="font-semibold">{name}</li>
                            {contacts.map((item) => (
                                <li key={item.label}>
                                    <span className="text-[#1b1b18]/50 dark:text-white/50">
                                        {item.label}:{' '}
                                    </span>
                                    {item.value}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </>
    );
}
