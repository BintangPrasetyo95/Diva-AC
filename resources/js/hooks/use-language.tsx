import React, { createContext, useContext, useSyncExternalStore } from 'react';

type Language = 'id' | 'en';

interface Translations {
    [key: string]: {
        id: string;
        en: string;
    };
}

export const translations: Translations = {
    acct_title: { id: 'Akun Saya', en: 'My Account' },
    acct_profile: { id: 'Profil Saya', en: 'My Profile' },
    acct_cars: { id: 'Kendaraan', en: 'Vehicles' },
    acct_history: { id: 'Riwayat Servis', en: 'Service History' },
    acct_purchases: { id: 'Pembelian', en: 'Purchases' },
    acct_gender: { id: 'Jenis Kelamin', en: 'Gender' },
    acct_male: { id: 'Laki-laki', en: 'Male' },
    acct_female: { id: 'Perempuan', en: 'Female' },
    acct_register_date: { id: 'Tanggal Daftar', en: 'Registration Date' },
    acct_no_cars: {
        id: 'Belum ada kendaraan terdaftar',
        en: 'No registered vehicles yet',
    },
    acct_no_services: {
        id: 'Belum ada riwayat servis',
        en: 'No service history yet',
    },
    acct_no_purchases: {
        id: 'Belum ada pembelian sparepart',
        en: 'No sparepart purchases yet',
    },
    acct_mechanic: { id: 'Mekanik', en: 'Mechanic' },
    acct_type: { id: 'Tipe', en: 'Type' },
    acct_date: { id: 'Tanggal', en: 'Date' },
    acct_status: { id: 'Status', en: 'Status' },
    acct_action: { id: 'Aksi', en: 'Action' },
    acct_total: { id: 'Total', en: 'Total' },
    acct_pay: { id: 'Bayar', en: 'Pay' },
    acct_change: { id: 'Kembali', en: 'Change' },
    acct_vehicle: { id: 'Kendaraan', en: 'Vehicle' },

    auth_logout: { id: 'Keluar', en: 'Log out' },
    placeholder_gallery: {
        id: 'Contoh: Tampak Depan Bengkel',
        en: 'e.g. Workshop Front View',
    },
    placeholder_name: { id: 'Contoh: Budi Santoso', en: 'e.g. John Doe' },
    placeholder_email: { id: 'budi@example.com', en: 'john@example.com' },
    placeholder_password: { id: 'Kata Sandi', en: 'Password' },
    placeholder_confirm_password: {
        id: 'Konfirmasi kata sandi',
        en: 'Confirm password',
    },
    placeholder_recovery_code: {
        id: 'Masukkan kode pemulihan',
        en: 'Enter recovery code',
    },
    label_password: { id: 'Kata Sandi', en: 'Password' },
    label_email: { id: 'Alamat Email', en: 'Email address' },
    label_confirm_password: {
        id: 'Konfirmasi kata sandi',
        en: 'Confirm password',
    },
    label_current_password: {
        id: 'Kata sandi saat ini',
        en: 'Current password',
    },
    label_new_password: { id: 'Kata sandi baru', en: 'New password' },
    btn_email_reset_link: {
        id: 'Kirim tautan reset kata sandi',
        en: 'Email password reset link',
    },
    text_or_return_to: { id: 'Atau, kembali ke', en: 'Or, return to' },
    dash_my_account: { id: 'Akun Saya', en: 'My Account' },
    msg_sparepart_updated: {
        id: 'Suku cadang berhasil diperbarui',
        en: 'Sparepart updated successfully',
    },
    msg_sparepart_added: {
        id: 'Suku cadang berhasil ditambahkan',
        en: 'Sparepart added successfully',
    },
    booking_err_unsure: {
        id: 'Kami tidak menerima jawaban, jadi booking Anda belum pasti terkirim. Isian Anda masih ada. Periksa koneksi internet, lalu coba lagi. Kalau ragu, tanyakan lewat WhatsApp supaya tidak terkirim dua kali.',
        en: 'We got no answer, so we cannot tell whether your booking was sent. Your details are still here. Check your internet connection and try again. If you are unsure, ask us on WhatsApp so it is not sent twice.',
    },
    booking_err_not_sent: {
        id: 'Booking belum terkirim karena halaman ini sudah terlalu lama dibuka. Isian Anda masih ada. Silakan coba kirim lagi.',
        en: 'Your booking was not sent because this page was open for too long. Your details are still here. Please try sending it again.',
    },
    booking_success: {
        id: 'Booking berhasil dikirim! Kami akan segera menghubungi Anda.',
        en: 'Booking submitted successfully! We will contact you soon.',
    },
    // Hero
    hero_tagline: {
        id: 'Layanan AC Mobil Premium & Suku Cadang Berkualitas Tinggi. Perawatan ahli untuk kenyamanan kendaraan Anda.',
        en: "Premium Car AC Services & High-Quality Spare Parts. Expert care for your vehicle's comfort.",
    },
    book_now: {
        id: 'Booking Sekarang',
        en: 'Book a Service',
    },
    explore_services: {
        id: 'Jelajahi Layanan',
        en: 'Explore Services',
    },
    scroll_explore: {
        id: 'Scroll untuk jelajah',
        en: 'Scroll to explore',
    },
    // Sections
    services_title: {
        id: 'Layanan Kami',
        en: 'Our Services',
    },
    booking_title: {
        id: 'Atur Jadwal Pertemuan',
        en: 'Book Your Appointment',
    },
    booking_subtitle: {
        id: 'Jadwalkan layanan dalam hitungan menit. Tim kami akan segera mengkonfirmasi slot Anda.',
        en: 'Schedule a service in minutes. Our team will confirm your slot shortly.',
    },
    booking_go: {
        id: 'Atur Jadwal Sekarang!',
        en: 'Book Your Appointment Now!',
    },
    contact_title: {
        id: 'Hubungi Kami',
        en: 'Contact Us',
    },
    testimonials_title: {
        id: 'Apa Kata Mereka',
        en: 'Testimonials',
    },
    // Services Detailed
    service_ac_title: {
        id: 'Service AC Mobil',
        en: 'Car AC Service',
    },
    service_ac_desc: {
        id: 'Diagnosa lengkap, pembersihan, dan perbaikan untuk semua jenis sistem AC mobil.',
        en: 'Complete diagnostics, cleaning, and repair for all types of car air conditioning systems.',
    },
    service_parts_title: {
        id: 'Jual Spare Parts',
        en: 'Sell Spare Parts',
    },
    service_parts_desc: {
        id: 'Suku cadang pengganti asli dan berkualitas tinggi termasuk kompresor, kondensor, dan lainnya.',
        en: 'Genuine and high-quality replacement parts including compressors, condensers, and more.',
    },
    service_maintenance_title: {
        id: 'Perawatan Umum',
        en: 'General Maintenance',
    },
    service_maintenance_desc: {
        id: 'Pemeriksaan rutin untuk mencegah kerusakan besar dan menjaga performa pendinginan optimal.',
        en: 'Routine check-ups to prevent major failures and maintain optimal cooling performance.',
    },
    service_freon_title: {
        id: 'Isi Freon',
        en: 'Freon Refilling',
    },
    service_freon_desc: {
        id: 'Pengisian ulang refrigeran berkualitas tinggi memastikan pendinginan yang aman bagi lingkungan dan efektif.',
        en: 'High-quality refrigerant recharging ensuring environmentally safe and effective cooling.',
    },
    service_odor_title: {
        id: 'Penghilang Bau',
        en: 'Odor Removal',
    },
    service_odor_desc: {
        id: 'Perawatan khusus untuk menghilangkan bakteri dan bau tidak sedap dari ventilasi AC Anda.',
        en: 'Specialized treatment to eliminate bacteria and unpleasant smells from your AC vents.',
    },
    service_vintage_title: {
        id: 'Alarm, Central Lock & Power Window',
        en: 'Alarm, Central Lock & Power Window',
    },
    service_vintage_desc: {
        id: 'Layanan khusus untuk alarm, central lock, dan power window mobil.',
        en: 'Specialized services for alarm, central lock, and power window systems.',
    },
    service_diagnostic_title: {
        id: 'Diagnostik Sistem',
        en: 'System Diagnostics',
    },
    service_diagnostic_desc: {
        id: 'Pemeriksaan menyeluruh menggunakan alat scan komputer canggih.',
        en: 'Thorough inspection using advanced computer scanning tools.',
    },
    service_overhaul_title: {
        id: 'Overhaul Kompresor',
        en: 'Compressor Overhaul',
    },
    service_overhaul_desc: {
        id: 'Perbaikan total kompresor untuk mengembalikan performa seperti baru.',
        en: 'Complete compressor repair to restore performance to like-new condition.',
    },
    service_whats_included: {
        id: 'Apa yang Termasuk',
        en: "What's Included",
    },
    service_comp_solutions: {
        id: 'Solusi Komprehensif',
        en: 'Comprehensive Solutions',
    },
    service_why_choose: {
        id: 'Mengapa Memilih Ini',
        en: 'Why Choose This',
    },
    service_expert_benefits: {
        id: 'Manfaat Ahli',
        en: 'Expert Benefits',
    },
    service_ready_start: {
        id: 'Siap untuk memulai?',
        en: 'Ready to start?',
    },
    service_book_now_cta: {
        id: 'Pesan layanan ini sekarang',
        en: 'Book this service now',
    },
    // Features & Benefits
    f_ac_1: {
        id: 'Diagnostik Sistem Menyeluruh',
        en: 'Full System Diagnostics',
    },
    f_ac_2: { id: 'Pembersihan Evaporator', en: 'Evaporator Cleaning' },
    f_ac_3: { id: 'Flushing Kondensor', en: 'Condenser Flushing' },
    f_ac_4: { id: 'Deteksi Kebocoran', en: 'Leak Detection' },
    b_ac_1: {
        id: 'Performa Pendinginan Optimal',
        en: 'Optimal Cooling Performance',
    },
    b_ac_2: { id: 'Kualitas Udara Lebih Baik', en: 'Improved Air Quality' },
    b_ac_3: { id: 'Usia Komponen Lebih Lama', en: 'Longer Component Life' },
    b_ac_4: { id: 'Efisiensi Bahan Bakar', en: 'Fuel Efficiency' },

    f_sp_1: { id: 'Kompresor Orisinal', en: 'Genuine Compressors' },
    f_sp_2: {
        id: 'Kondensor Berkualitas Tinggi',
        en: 'High-Quality Condensers',
    },
    f_sp_3: { id: 'Katup Ekspansi', en: 'Expansion Valves' },
    f_sp_4: { id: 'Receiver Drier', en: 'Receiver Driers' },
    b_sp_1: { id: 'Performa Standar Pabrik', en: 'Factory Performance' },
    b_sp_2: { id: 'Garansi Terjamin', en: 'Warranty Guaranteed' },
    b_sp_3: { id: 'Kecocokan Sempurna', en: 'Perfect Fitment' },
    b_sp_4: { id: 'Ketahanan yang Handal', en: 'Reliable Longevity' },

    f_mn_1: { id: 'Pemeriksaan Berkala', en: 'Periodic Check-ups' },
    f_mn_2: { id: 'Inspeksi Sabuk/Belt', en: 'Belt Inspection' },
    f_mn_3: { id: 'Uji Tekanan', en: 'Pressure Testing' },
    f_mn_4: { id: 'Penggantian Filter', en: 'Filter Replacement' },
    b_mn_1: { id: 'Mencegah Perbaikan Mahal', en: 'Prevent Costly Repairs' },
    b_mn_2: { id: 'Ketenangan Pikiran', en: 'Peace of Mind' },
    b_mn_3: { id: 'Kenyamanan Konsisten', en: 'Consistent Comfort' },
    b_mn_4: { id: 'Nilai Jual Kembali Kendaraan', en: 'Vehicle Resale Value' },

    f_fr_1: {
        id: 'Refrigeran Kemurnian Tinggi',
        en: 'High-Purity Refrigerant',
    },
    f_fr_2: { id: 'Pengukuran Presisi', en: 'Precise Measurement' },
    f_fr_3: { id: 'Uji Vakum', en: 'Vacuum Testing' },
    f_fr_4: { id: 'Isi Ulang Pelumas', en: 'Lubricant Recharge' },
    b_fr_1: { id: 'Pendinginan Instan', en: 'Instant Cooling' },
    b_fr_2: { id: 'Gas Ramah Lingkungan', en: 'Eco-Friendly Gases' },
    b_fr_3: { id: 'Perlindungan Kompresor', en: 'Compressor Protection' },
    b_fr_4: { id: 'Beban Energi Rendah', en: 'Low Energy Draw' },

    f_or_1: { id: 'Perawatan Ozon', en: 'Ozone Treatment' },
    f_or_2: { id: 'Fogging Antibakteri', en: 'Antibacterial Fogging' },
    f_or_3: { id: 'Sanitasi Filter', en: 'Filter Sanitization' },
    f_or_4: { id: 'Pembersihan Saluran Dalam', en: 'Deep Duct Cleaning' },
    b_or_1: { id: 'Aroma Kabin Segar', en: 'Fresh Cabin Scent' },
    b_or_2: { id: 'Eliminasi Alergen', en: 'Eliminate Allergens' },
    b_or_3: { id: 'Lingkungan Lebih Sehat', en: 'Healthier Environment' },
    b_or_4: { id: 'Menghilangkan Bau Membandel', en: 'Remove Stubborn Smells' },

    f_cl_1: { id: 'Pemasangan Alarm', en: 'Alarm Installation' },
    f_cl_2: { id: 'Perbaikan Central Lock', en: 'Central Lock Repair' },
    f_cl_3: { id: 'Servis Power Window', en: 'Power Window Service' },
    f_cl_4: { id: 'Kabel Elektrikal', en: 'Electrical Wiring' },
    b_cl_1: { id: 'Keamanan Kendaraan', en: 'Vehicle Security' },
    b_cl_2: { id: 'Kemudahan Penggunaan', en: 'Convenience' },
    b_cl_3: { id: 'Operasi yang Halus', en: 'Smooth Operation' },
    b_cl_4: { id: 'Utamakan Keselamatan', en: 'Safety First' },

    f_dg_1: { id: 'Scanning Komputerisasi', en: 'Computerized Scanning' },
    f_dg_2: { id: 'Kalibrasi Sensor', en: 'Sensor Calibration' },
    f_dg_3: {
        id: 'Uji Kontinuitas Elektrikal',
        en: 'Electrical Continuity Test',
    },
    f_dg_4: { id: 'Pembersihan Kode Error', en: 'Error Code Clearing' },
    b_dg_1: { id: 'Akurasi Tepat', en: 'Pinpoint Accuracy' },
    b_dg_2: { id: 'Troubleshooting Cepat', en: 'Fast Troubleshooting' },
    b_dg_3: { id: 'Cegah Spekulasi Ganti Part', en: 'Prevent Parts Guessing' },
    b_dg_4: { id: 'Laporan Kesehatan Digital', en: 'Digital Health Report' },

    f_ov_1: { id: 'Pembongkaran Total', en: 'Full Disassembly' },
    f_ov_2: { id: 'Pembersihan Internal', en: 'Internal Cleaning' },
    f_ov_3: { id: 'Ganti Seal & Gasket', en: 'Seal & Gasket Replacement' },
    f_ov_4: { id: 'Uji Tekanan', en: 'Pressure Testing' },
    b_ov_1: { id: 'Kembalikan Daya Dingin', en: 'Restore Cooling Power' },
    b_ov_2: { id: 'Operasi Hening', en: 'Quiet Operation' },
    b_ov_3: { id: 'Perbaikan Hemat Biaya', en: 'Cost-Effective Repair' },
    b_ov_4: { id: 'Perpanjang Usia Komponen', en: 'Extended Component Life' },
    service_stat_clients: { id: 'Pelanggan Puas', en: 'Satisfied Clients' },
    service_stat_experience: { id: 'Tahun Pengalaman', en: 'Years Experience' },
    service_stat_parts: { id: 'Suku Cadang Asli', en: 'Genuine Parts' },
    service_stat_support: { id: 'Respon Dukungan', en: 'Support Response' },
    // Description Section
    desc_title: {
        id: 'Kenyamanan perjalanan maksimal dengan layanan ahli berbasis pengalaman bertahun-tahun untuk memastikan sistem pendingin kendaraan Anda tetap di performa puncak.',
        en: "Maximum driving comfort powered by years of experience and expert services to keep your vehicle's cooling system at peak performance.",
    },
    desc_p1: {
        id: 'Di Diva AC, kami percaya bahwa setiap perjalanan harus terasa nyaman. Dengan keahlian bertahun-tahun dalam kontrol iklim otomotif, kami menyediakan layanan khusus yang memastikan sistem AC kendaraan Anda berjalan pada performa puncak.',
        en: "At Diva AC, we believe that every drive should be comfortable. With years of expertise in automotive climate control, we provide specialized services that ensure your vehicle's AC system runs at peak performance.",
    },
    desc_p2: {
        id: 'Mulai dari perawatan rutin hingga perbaikan kompleks dan distribusi suku cadang berkualitas tinggi, teknisi bersertifikat kami menggunakan alat diagnosa canggih untuk memberikan hasil yang dapat Anda rasakan seketika.',
        en: 'From routine maintenance to complex repairs and high-quality spare parts distribution, our certified technicians use state-of-the-art diagnostic tools to deliver results you can feel instantly.',
    },
    // Contact
    location_label: {
        id: 'Lokasi Kami',
        en: 'Our Location',
    },
    whatsapp_phone: {
        id: 'Whatsapp & Telepon',
        en: 'Whatsapp & Phone',
    },
    opening_hours: {
        id: 'Jam Operasional',
        en: 'Opening Hours',
    },
    mon_sat: {
        id: 'Senin - Sabtu',
        en: 'Mon - Sat',
    },
    sun_closed: {
        id: 'Minggu: Tutup',
        en: 'Sun: Closed',
    },
    privacy_consent_prefix: {
        id: 'Dengan melanjutkan, Anda menyetujui',
        en: 'By continuing, you agree to our',
    },
    privacy_link_text: {
        id: 'Kebijakan Privasi',
        en: 'Privacy Policy',
    },
    footer_all_rights: {
        id: 'Hak cipta dilindungi undang-undang. Solusi Iklim Otomotif Premium.',
        en: 'All rights reserved. Premium Automotive Climate Solutions.',
    },
    need_else: {
        id: 'Butuh sesuatu yang lain?',
        en: 'Need something else?',
    },
    ask_us: {
        id: 'Tanya kami apa saja',
        en: 'Ask us anything',
    },
    show_all: {
        id: 'Tampilkan Semua',
        en: 'Show All',
    },
    show_less: {
        id: 'Tampilkan Lebih Sedikit',
        en: 'Show Less',
    },
    // Menu
    appearance: {
        id: 'Tampilan',
        en: 'Appearance',
    },
    language: {
        id: 'Bahasa',
        en: 'Language',
    },
    account: {
        id: 'Akun',
        en: 'Account',
    },
    login: {
        id: 'Masuk',
        en: 'Log in',
    },
    register: {
        id: 'Daftar',
        en: 'Register',
    },
    dashboard: {
        id: 'Dashboard',
        en: 'Dashboard',
    },
    // New Translations
    what_we_do: {
        id: 'Apa Yang Kami Lakukan',
        en: 'What We Do',
    },
    services_subtitle: {
        id: 'Solusi komprehensif untuk kebutuhan kontrol iklim otomotif Anda.',
        en: 'Comprehensive solutions for your automotive climate control needs.',
    },
    learn_more: {
        id: 'Pelajari lebih lanjut',
        en: 'Learn more',
    },
    testimonials_trusted: {
        id: 'Dipercaya oleh Penggemar Mobil',
        en: 'Trusted by Car Enthusiasts',
    },
    testimonials_subtitle: {
        id: 'Baca apa yang dikatakan pelanggan kami tentang pengalaman mereka.',
        en: 'Read what our customers have to say about their experience.',
    },
    testimonials_day_ago: {
        id: 'Hari lalu',
        en: 'Day ago',
    },
    testimonials_days_ago: {
        id: 'Hari lalu',
        en: 'Days ago',
    },
    testimonials_week_ago: {
        id: 'Minggu lalu',
        en: 'Week ago',
    },
    testimonials_weeks_ago: {
        id: 'Minggu lalu',
        en: 'Weeks ago',
    },
    testimonials_month_ago: {
        id: 'Bulan lalu',
        en: 'Month ago',
    },
    testimonials_months_ago: {
        id: 'Bulan lalu',
        en: 'Months ago',
    },
    testimonials_year_ago: {
        id: 'Tahun lalu',
        en: 'Year ago',
    },
    testimonials_years_ago: {
        id: 'Tahun lalu',
        en: 'Years ago',
    },
    see_more: {
        id: 'Lihat Selengkapnya',
        en: 'See More',
    },
    see_less: {
        id: 'Lihat Lebih Sedikit',
        en: 'See Less',
    },
    // Auth - Login
    auth_login_title: {
        id: 'Masuk ke akun Anda',
        en: 'Log in to your account',
    },
    auth_login_description: {
        id: 'Masukkan email dan kata sandi Anda untuk masuk',
        en: 'Enter your email and password below to log in',
    },
    auth_login_button: {
        id: 'Masuk',
        en: 'Log in',
    },
    auth_no_account: {
        id: 'Belum punya akun?',
        en: "Don't have an account?",
    },
    auth_sign_up: {
        id: 'Daftar',
        en: 'Sign up',
    },
    auth_forgot_password: {
        id: 'Lupa kata sandi?',
        en: 'Forgot password?',
    },
    auth_remember_me: {
        id: 'Ingat saya',
        en: 'Remember me',
    },
    // Auth - Register
    auth_register_title: {
        id: 'Buat akun baru',
        en: 'Create an account',
    },
    auth_register_description: {
        id: 'Masukkan detail Anda untuk membuat akun',
        en: 'Enter your details below to create your account',
    },
    auth_create_account: {
        id: 'Buat Akun',
        en: 'Create account',
    },
    auth_already_account: {
        id: 'Sudah punya akun?',
        en: 'Already have an account?',
    },
    auth_log_in: {
        id: 'Masuk',
        en: 'Log in',
    },
    // Auth - Verify email
    auth_confirm_title: {
        id: 'Masukkan kata sandi Anda',
        en: 'Confirm your password',
    },
    auth_confirm_description: {
        id: 'Bagian ini berisi pengaturan keamanan. Masukkan kata sandi Anda untuk melanjutkan.',
        en: 'This is a secure area of the application. Please confirm your password before continuing.',
    },
    auth_confirm_button: { id: 'Lanjutkan', en: 'Confirm password' },
    auth_verify_title: { id: 'Verifikasi email Anda', en: 'Verify your email' },
    auth_verify_description: {
        id: 'Klik tautan di email verifikasi dari kami untuk membuka akun Anda. Belum menerimanya? Periksa folder spam, atau minta tautan baru di bawah.',
        en: 'Click the link in our verification email to open your account. No email? Check your spam folder, or request a new link below.',
    },
    auth_verify_sent: {
        id: 'Tautan verifikasi baru sudah dikirim ke email Anda.',
        en: 'A new verification link has been sent to your email address.',
    },
    auth_verify_mail_failed: {
        id: 'Email verifikasi belum bisa dikirim. Akun Anda tetap tersimpan. Silakan coba lagi nanti.',
        en: 'The verification email could not be sent. Your account is saved. Please try again later.',
    },
    auth_verify_resend: {
        id: 'Kirim email verifikasi',
        en: 'Send verification email',
    },
    auth_verify_your_email: { id: 'Email Anda:', en: 'Your email:' },
    auth_verify_change_email: {
        id: 'Alamat salah? Ubah di sini',
        en: 'Wrong address? Change it here',
    },
    profile_unverified: {
        id: 'Email Anda belum diverifikasi.',
        en: 'Your email address is unverified.',
    },
    // Auth - Shared fields
    dash_logout: {
        id: 'Keluar',
        en: 'Log out',
    },
    dash_workshop_identity: {
        id: 'Identitas Bengkel',
        en: 'Workshop Identity',
    },
    dash_general_info: {
        id: 'Info Umum',
        en: 'General Info',
    },
    dash_workshop_name: {
        id: 'Nama Bengkel',
        en: 'Workshop Name',
    },
    dash_whatsapp: {
        id: 'Nomor WhatsApp',
        en: 'WhatsApp Number',
    },
    dash_add_user: { id: 'Tambah Pengguna Baru', en: 'Add New User' },
    dash_full_name: { id: 'Nama Lengkap', en: 'Full Name' },
    dash_password: { id: 'Kata Sandi', en: 'Password' },
    dash_confirm_password: {
        id: 'Konfirmasi Kata Sandi',
        en: 'Confirm Password',
    },
    dash_cancel: { id: 'Batal', en: 'Cancel' },
    dash_income: { id: 'Pendapatan', en: 'Income' },
    dash_cars: { id: 'Mobil', en: 'Cars' },
    day_monday: { id: 'Senin', en: 'Monday' },
    day_tuesday: { id: 'Selasa', en: 'Tuesday' },
    day_wednesday: { id: 'Rabu', en: 'Wednesday' },
    day_thursday: { id: 'Kamis', en: 'Thursday' },
    day_friday: { id: 'Jumat', en: 'Friday' },
    day_saturday: { id: 'Sabtu', en: 'Saturday' },
    day_sunday: { id: 'Minggu', en: 'Sunday' },
    day_closed: { id: 'Tutup', en: 'Closed' },
    auth_email: {
        id: 'Alamat Email',
        en: 'Email address',
    },
    auth_email_placeholder: {
        id: 'Alamat Email anda',
        en: 'Your Email Address',
    },
    auth_password: {
        id: 'Kata Sandi',
        en: 'Password',
    },
    auth_confirm_password: {
        id: 'Konfirmasi Kata Sandi',
        en: 'Confirm password',
    },
    auth_name: {
        id: 'Nama',
        en: 'Name',
    },
    auth_username: {
        id: 'Username',
        en: 'Username',
    },
    auth_username_placeholder: {
        id: 'Username anda untuk login',
        en: 'Your Username for Login Credentials',
    },
    auth_name_placeholder: {
        id: 'Nama lengkap',
        en: 'Full name',
    },
    auth_password_placeholder: {
        id: 'Kata sandi',
        en: 'Password',
    },
    auth_confirm_password_placeholder: {
        id: 'Konfirmasi kata sandi',
        en: 'Confirm password',
    },
    // Booking Page
    book_appointment: {
        id: 'Pesan Jadwal',
        en: 'Book an Appointment',
    },
    booking_form_subtitle: {
        id: 'Isi formulir di bawah ini untuk menjadwalkan layanan Anda. Kami akan mengkonfirmasi jadwal Anda melalui WhatsApp.',
        en: 'Fill out the form below to schedule your service. We will confirm your appointment via WhatsApp.',
    },
    name: {
        id: 'Nama Lengkap',
        en: 'Full Name',
    },
    phone: {
        id: 'Telepon / WhatsApp',
        en: 'Phone / WhatsApp',
    },
    phone_placeholder: {
        id: 'No telepon/whatsapp anda',
        en: 'Your Phone/whatsapp number',
    },
    car_model: {
        id: 'Model & Tahun Mobil',
        en: 'Car Model & Year',
    },
    booking_placeholder_name: {
        id: 'Nama Anda',
        en: 'Your Name',
    },
    booking_placeholder_phone: {
        id: 'Nomor Whatsapp Anda',
        en: 'Your Phone / WhatsApp',
    },
    booking_placeholder_notes: {
        id: 'Deskripsikan masalah yang Anda alami...',
        en: 'Describe any issues you are experiencing...',
    },
    booking_placeholder_car_model: {
        id: 'Contoh: Daihatsu Ayla 2022',
        en: 'e.g. Daihatsu Ayla 2022',
    },
    date: {
        id: 'Tanggal Pilihan',
        en: 'Preferred Date',
    },
    time: {
        id: 'Waktu Pilihan',
        en: 'Preferred Time',
    },
    service_type: {
        id: 'Jenis Layanan',
        en: 'Service Needed',
    },
    notes: {
        id: 'Catatan Tambahan',
        en: 'Additional Notes',
    },
    submit_booking: {
        id: 'Konfirmasi Pesanan',
        en: 'Confirm Booking',
    },
    service_opt_inspection: {
        id: 'Inspeksi / Pengecekan AC',
        en: 'AC Inspection / Check-up',
    },
    service_opt_cleaning: {
        id: 'Cuci AC',
        en: 'AC Cleaning',
    },
    service_opt_freon: {
        id: 'Isi Freon',
        en: 'Freon Refill',
    },
    service_opt_repair: {
        id: 'Perbaikan / Ganti Sparepart',
        en: 'Parts Repair / Replacement',
    },
    service_opt_other: {
        id: 'Lainnya / Kurang Yakin',
        en: 'Other / Not Sure',
    },
    // Sparepart Section
    buy_sparepart_title: {
        id: 'Beli Sparepart Sekarang!',
        en: 'Buy Sparepart Now!',
    },
    buy_sparepart_desc: {
        id: 'Temukan berbagai macam sparepart original untuk kenyamanan AC mobil kesayangan Anda. Kualitas terjamin dan harga terbaik.',
        en: "Find a wide range of original spare parts for your beloved car's AC comfort. Guaranteed quality and best prices.",
    },
    buy_now: {
        id: 'Beli Sekarang',
        en: 'Buy Now',
    },
    // Spareparts Page
    spareparts_page_title: {
        id: 'Beli Sparepart',
        en: 'Buy Spareparts',
    },
    spareparts_page_subtitle: {
        id: 'Pilih sparepart yang Anda butuhkan dan isi formulir untuk memesan.',
        en: 'Select the spareparts you need and fill the form to order.',
    },
    add_more_spareparts: {
        id: 'Tambah Sparepart Lain',
        en: 'Add More Spareparts',
    },
    remove: {
        id: 'Hapus',
        en: 'Remove',
    },
    form_address: {
        id: 'Alamat Pengiriman',
        en: 'Shipping Address',
    },
    address_placeholder: {
        id: 'Masukkan alamat lengkap pengiriman...',
        en: 'Enter full shipping address...',
    },
    sp_compressor: {
        id: 'Kompresor AC',
        en: 'AC Compressor',
    },
    sp_condenser: {
        id: 'Kondensor AC',
        en: 'AC Condenser',
    },
    sp_evaporator: {
        id: 'Evaporator AC',
        en: 'AC Evaporator',
    },
    sp_filter: {
        id: 'Filter Kabin',
        en: 'Cabin Filter',
    },
    sp_freon: {
        id: 'Freon R134a',
        en: 'R134a Freon',
    },
    confirm_purchase: {
        id: 'Konfirmasi Pembelian',
        en: 'Confirm Purchase',
    },
    select_sparepart: {
        id: 'Pilih Sparepart',
        en: 'Select Sparepart',
    },
    // Brands & Legal
    brands_header_subtitle: {
        id: 'Layanan Ahli dengan',
        en: 'Expert Care with',
    },
    brands_header_title_premium: {
        id: 'Brand',
        en: 'Trusted',
    },
    brands_header_title_brands: {
        id: 'Terpercaya',
        en: 'Brands',
    },
    footer_trademark_disclaimer: {
        id: 'Sanggahan Merek Dagang',
        en: 'Trademark Disclaimer',
    },
    footer_trademark_desc: {
        id: 'Semua nama merek, logo, dan merek dagang yang digunakan di situs ini adalah milik dari pemiliknya masing-masing. Diva AC adalah pusat layanan independen dan tidak berafiliasi dengan, atau didukung oleh, merek-merek tersebut.',
        en: 'All brand names, logos, and trademarks used on this site are property of their respective owners. Diva AC is an independent service center and is not affiliated with, or endorsed by, these brands.',
    },
    // Dashboard
    dash_title: {
        id: 'Dashboard',
        en: 'Dashboard',
    },
    dash_booking_queue: {
        id: 'Antrean Booking',
        en: 'Booking Queue',
    },
    dash_morning: { id: 'Selamat pagi, {name}', en: 'Good morning, {name}' },
    dash_noon: { id: 'Selamat siang, {name}', en: 'Good afternoon, {name}' },
    dash_afternoon: {
        id: 'Selamat sore, {name}',
        en: 'Good afternoon, {name}',
    },
    dash_evening: { id: 'Selamat malam, {name}', en: 'Good evening, {name}' },
    dash_new_service: {
        id: 'Servis Baru',
        en: 'New Service',
    },
    dash_stat_total_services: {
        id: 'Total Servis',
        en: 'Total Services',
    },
    dash_stat_customers: {
        id: 'Pelanggan',
        en: 'Customers',
    },
    dash_col_customer: {
        id: 'Pelanggan',
        en: 'Customer',
    },
    dash_col_car: {
        id: 'Mobil',
        en: 'Car',
    },
    dash_col_status: {
        id: 'Status',
        en: 'Status',
    },
    dash_col_date: {
        id: 'Tanggal',
        en: 'Date',
    },
    dash_stock_alerts: {
        id: 'Peringatan Stok',
        en: 'Stock Alerts',
    },
    dash_pos: {
        id: 'Kasir (POS)',
        en: 'Point of Sale (POS)',
    },
    dash_system: {
        id: 'Sistem',
        en: 'System',
    },
    dash_delete_info: {
        id: 'Hapus Info',
        en: 'Delete Info',
    },
    dash_service_image: {
        id: 'Gambar Layanan',
        en: 'Service Image',
    },
    dash_page_content_id: {
        id: 'Konten Halaman (ID)',
        en: 'Page Content (ID)',
    },
    dash_page_content_en: {
        id: 'Konten Halaman (EN)',
        en: 'Page Content (EN)',
    },
    dash_update_all: {
        id: 'Perbarui Semua Layanan',
        en: 'Update All Services',
    },
    dash_help: {
        id: 'Bantuan & Dukungan',
        en: 'Help & Support',
    },
    dash_inventory_desc: {
        id: 'Kelola stok suku cadang dan peringatan.',
        en: 'Manage spare parts stock and alerts.',
    },
    dash_filter_all: {
        id: 'Semua',
        en: 'All',
    },
    dash_ascending: {
        id: 'Menaik',
        en: 'Ascending',
    },
    dash_descending: {
        id: 'Menurun',
        en: 'Descending',
    },
    dash_col_id: {
        id: 'ID',
        en: 'ID',
    },
    dash_col_mechanic: {
        id: 'Mekanik',
        en: 'Mechanic',
    },
    dash_sort: {
        id: 'Urutkan',
        en: 'Sort',
    },
    dash_col_category: {
        id: 'Kategori',
        en: 'Category',
    },
    dash_update_stock: {
        id: 'Update Stok',
        en: 'Update Stock',
    },
    dash_add_part: {
        id: 'Tambah Suku Cadang',
        en: 'Add Part',
    },
    dash_total_items: {
        id: 'Total Barang',
        en: 'Total Items',
    },
    dash_low_stock: {
        id: 'Stok Menipis',
        en: 'Low Stock',
    },
    dash_total_value: {
        id: 'Total Nilai',
        en: 'Total Value',
    },
    dash_out_of_stock: {
        id: 'Stok Habis',
        en: 'Out of Stock',
    },
    dash_in_stock: {
        id: 'Tersedia',
        en: 'In Stock',
    },
    dash_add_customer: {
        id: 'Tambah Pelanggan',
        en: 'Add Customer',
    },
    dash_stock_amount: {
        id: 'Jumlah Stok',
        en: 'Stock Amount',
    },
    dash_part_name: {
        id: 'Nama Suku Cadang',
        en: 'Part Name',
    },
    dash_description: {
        id: 'Deskripsi',
        en: 'Description',
    },
    dash_manage_cars: {
        id: 'Kelola Mobil',
        en: 'Manage Cars',
    },
    dash_complete_service: {
        id: 'Selesaikan Layanan',
        en: 'Complete Service',
    },
    // Sparepart Order - Public success modal
    order_confirmed_title: {
        id: 'Pesanan Dikonfirmasi',
        en: 'Order Confirmed',
    },
    order_confirmed_desc: {
        id: 'Konfirmasi pembelian berhasil, data sudah dikirim ke admin. Apakah Anda ingin memberi tahu admin melalui WhatsApp?',
        en: 'Order confirmed successfully, your data has been sent to the admin. Would you like to notify the admin on WhatsApp?',
    },
    order_open_wa: { id: 'Buka WhatsApp', en: 'Open WhatsApp' },
    order_close: { id: 'Tutup', en: 'Close' },
    order_err_empty: {
        id: 'Pilih minimal satu suku cadang.',
        en: 'Please select at least one sparepart.',
    },
    order_err_part: {
        id: 'Salah satu suku cadang sudah tidak tersedia. Muat ulang halaman ini, lalu pilih lagi.',
        en: 'One of the spareparts is no longer available. Reload this page and choose again.',
    },
    order_err_quantity: {
        id: 'Periksa pesanan Anda: jumlah tiap suku cadang 1 sampai 1000, dan maksimal 50 baris. Untuk pesanan lebih besar, hubungi kami lewat WhatsApp.',
        en: 'Check your order: 1 to 1000 of each sparepart, and at most 50 lines. For a larger order, contact us on WhatsApp.',
    },
    order_err_bot_check: {
        id: 'Pemeriksaan keamanan belum berhasil. Tunggu sebentar, lalu coba lagi.',
        en: 'The security check did not succeed. Wait a moment, then try again.',
    },
    order_err_details: {
        id: 'Periksa nama, nomor telepon, dan alamat Anda. Isinya mungkin kosong atau terlalu panjang.',
        en: 'Check your name, phone number and address. One may be empty or too long.',
    },
    order_err_failed: {
        id: 'Pesanan gagal dikirim. Silakan coba lagi.',
        en: 'Failed to submit order. Please try again.',
    },
    // Sparepart Sell Admin page
    sell_col_customer: { id: 'Pelanggan', en: 'Customer' },
    sell_col_items: { id: 'Barang', en: 'Items' },
    sell_col_total: { id: 'Total', en: 'Total' },
    sell_col_status: { id: 'Status', en: 'Status' },
    sell_status_selesai: { id: 'Selesai', en: 'Done' },
    sell_status_pending: { id: 'Menunggu', en: 'Pending' },
    sell_verify: { id: 'Verifikasi', en: 'Verify' },
    sell_view_title: { id: 'Detail Pesanan', en: 'Order Details' },
    sell_view_desc: {
        id: 'Lihat detail lengkap pesanan sparepart ini.',
        en: 'Review the full details of this sparepart order.',
    },
    sell_customer_name: { id: 'Nama Pelanggan', en: 'Customer Name' },
    sell_phone: { id: 'Telepon', en: 'Phone' },
    sell_address: { id: 'Alamat', en: 'Address' },
    sell_order_items: { id: 'Barang Dipesan', en: 'Order Items' },
    sell_total_price: { id: 'Total Harga', en: 'Total Price' },
    err_stock_changed: {
        id: 'Stok berubah menjadi {value} selagi formulir ini terbuka. Tutup formulir ini, buka lagi, lalu periksa jumlahnya.',
        en: 'The stock changed to {value} while this form was open. Close the form, open it again and check the number.',
    },
    err_part_two_prices: {
        id: 'Suku cadang yang sama tercantum dua kali dengan harga berbeda. Gunakan satu baris saja untuk tiap suku cadang.',
        en: 'The same part is listed twice with different prices. Keep one line per part.',
    },
    sell_err_verify_pending: {
        id: 'Hanya pesanan yang menunggu yang bisa diverifikasi.',
        en: 'Only pending orders can be verified.',
    },
    sell_err_cancel_pending: {
        id: 'Hanya pesanan yang menunggu yang bisa dibatalkan.',
        en: 'Only pending orders can be cancelled.',
    },
    sell_err_update_pending: {
        id: 'Hanya pesanan yang menunggu yang bisa diubah.',
        en: 'Only pending orders can be updated.',
    },
    sell_err_short_stock: {
        id: 'Stok {name} tidak cukup: tersedia {available}, diminta {requested}.',
        en: 'Not enough stock for {name}: {available} available, {requested} requested.',
    },
    sell_err_part_deleted: {
        id: '{name} sudah dihapus dari inventaris. Edit lalu simpan pesanan untuk mengeluarkannya (total dihitung ulang), atau batalkan pesanan.',
        en: '{name} has been deleted from inventory. Edit and save the order to drop it (the total is recalculated), or cancel the order.',
    },
    quantity: { id: 'Jumlah', en: 'Quantity' },
    dash_select_existing: {
        id: 'Pilih Mobil',
        en: 'Select Registered Car',
    },
    income_title: {
        id: 'Laporan Pendapatan',
        en: 'Income Report',
    },
    income_subtitle: {
        id: 'Ringkasan pemasukan dari servis dan penjualan suku cadang.',
        en: 'Summary of income from services and sparepart sales.',
    },
    income_total: {
        id: 'Total Pendapatan',
        en: 'Total Revenue',
    },
    income_service: {
        id: 'Pendapatan Servis',
        en: 'Service Revenue',
    },
    income_parts: {
        id: 'Penjualan Suku Cadang',
        en: 'Sparepart Sales',
    },
    income_transactions_count: {
        id: 'Jumlah Transaksi',
        en: 'Number of Transactions',
    },
    income_transactions_title: {
        id: 'Transaksi',
        en: 'Transactions',
    },
    income_empty: {
        id: 'Belum ada transaksi di bulan ini.',
        en: 'No transactions found this month.',
    },
    income_col_date: {
        id: 'Tanggal',
        en: 'Date',
    },
    income_col_desc: {
        id: 'Keterangan',
        en: 'Description',
    },
    income_col_customer: {
        id: 'Pelanggan',
        en: 'Customer',
    },
    income_col_category: {
        id: 'Kategori',
        en: 'Category',
    },
    income_col_amount: {
        id: 'Jumlah',
        en: 'Amount',
    },
    income_col_total: {
        id: 'Total',
        en: 'Total',
    },
    category_service: {
        id: 'Servis',
        en: 'Service',
    },
    category_sparepart: {
        id: 'Suku Cadang',
        en: 'Sparepart',
    },
    dash_create_booking: {
        id: 'Buat Booking Baru',
        en: 'Create New Booking',
    },
    booking_form_customer_phone: {
        id: 'Nomor WhatsApp / Telepon',
        en: 'WhatsApp / Phone Number',
    },
    booking_form_car_model: {
        id: 'Model & Tahun Mobil',
        en: 'Car Model & Year',
    },
    booking_form_date: {
        id: 'Tanggal Booking',
        en: 'Booking Date',
    },
    booking_form_time: {
        id: 'Jam Booking',
        en: 'Booking Time',
    },
    booking_form_service_type: {
        id: 'Jenis Layanan',
        en: 'Service Type',
    },
    booking_form_saving: {
        id: 'Menyimpan...',
        en: 'Saving...',
    },
    // Breadcrumbs
    Dashboard: { id: 'Dashboard', en: 'Dashboard' },
    Customers: { id: 'Pelanggan', en: 'Customers' },
    Cars: { id: 'Mobil', en: 'Cars' },
    'Laporan Pendapatan': { id: 'Laporan Pendapatan', en: 'Income Report' },
    Inventory: { id: 'Stok Suku Cadang', en: 'Parts Stock' },
    Backups: { id: 'Backup Data', en: 'Data Backup' },
    'Stock history': { id: 'Riwayat Stok', en: 'Stock History' },
    'Akun Saya': { id: 'Akun Saya', en: 'My Account' },
    Services: { id: 'Servis', en: 'Services' },
    'Workshop Identity': { id: 'Identitas Bengkel', en: 'Workshop Identity' },
    'My Account': { id: 'Akun Saya', en: 'My Account' },
    Details: { id: 'Detail', en: 'Details' },
    'Sparepart Orders': { id: 'Penjualan Suku Cadang', en: 'Parts Sales' },

    // Service Form Modal Translations
    dash_service_updated: {
        id: 'Perubahan servis sudah disimpan',
        en: 'The changes to the service are saved',
    },
    dash_service_created: {
        id: 'Servis baru sudah disimpan',
        en: 'The new service is saved',
    },
    dash_customer: { id: 'Pelanggan', en: 'Customer' },
    dash_mechanic: { id: 'Mekanik', en: 'Mechanic' },
    dash_status: { id: 'Status', en: 'Status' },
    dash_total: { id: 'Total', en: 'Total' },

    // Pagination
    dash_showing: { id: 'Menampilkan', en: 'Showing' },
    dash_of: { id: 'dari', en: 'of' },
    dash_prev: { id: 'Sebelumnya', en: 'Previous' },
    dash_next: { id: 'Berikutnya', en: 'Next' },

    // Inventory Form Modal Translations
    dash_col_price: { id: 'Harga', en: 'Price' },
    dash_notes: { id: 'Catatan', en: 'Notes' },

    // Car Form Modals Translations
    dash_create_new_car_sub: {
        id: 'Tambahkan mobil baru ke database. Anda dapat menghubungkannya dengan pelanggan lama atau membuat pelanggan baru.',
        en: 'Add a new car to the database. You can assign it to an existing customer or create a new one.',
    },
    dash_phone_number: { id: 'Nomor Telepon', en: 'Phone Number' },
    dash_email: { id: 'Email', en: 'Email' },
    dash_gender: { id: 'Jenis Kelamin', en: 'Gender' },
    dash_address: { id: 'Alamat', en: 'Address' },
    dash_saving: { id: 'Menyimpan...', en: 'Saving...' },
    dash_add_car: { id: 'Tambah Mobil', en: 'Add Car' },
    dash_edit_car_sub: {
        id: 'Perbarui detail mobil atau ubah pemiliknya.',
        en: 'Update car details or change the owner.',
    },
    dash_car_created: {
        id: 'Mobil berhasil ditambahkan',
        en: 'Car successfully created',
    },
    dash_car_updated: {
        id: 'Mobil berhasil diperbarui',
        en: 'Car successfully updated',
    },
    dash_col_owner: { id: 'Pemilik', en: 'Owner' },
    dash_col_actions: { id: 'Aksi', en: 'Actions' },

    // Shared admin parts, see docs/admin-ux.md
    ui_save: { id: 'Simpan', en: 'Save' },
    ui_close: { id: 'Tutup', en: 'Close' },
    ui_more: { id: 'Lainnya', en: 'More' },
    ui_working: { id: 'Sedang diproses...', en: 'Working...' },
    ui_edit: { id: 'Ubah', en: 'Edit' },
    ui_delete: { id: 'Hapus', en: 'Delete' },
    ui_required: { id: 'wajib', en: 'required' },
    ui_optional: { id: 'opsional', en: 'optional' },
    ui_notifications: { id: 'Pemberitahuan', en: 'Notifications' },
    ui_pages: { id: 'Halaman daftar', en: 'List pages' },
    ui_page_of: {
        id: 'Halaman {page} dari {last}',
        en: 'Page {page} of {last}',
    },
    ui_select_placeholder: {
        id: 'Pilih salah satu...',
        en: 'Select an option...',
    },
    ui_select_open: { id: 'Buka daftar pilihan', en: 'Open the list' },
    ui_select_empty: { id: 'Tidak ditemukan.', en: 'Nothing found.' },
    ui_file_choose: { id: 'Pilih file', en: 'Choose a file' },
    ui_file_change: { id: 'ketuk untuk mengganti', en: 'tap to change' },
    ui_unsaved_title: {
        id: 'Tutup tanpa menyimpan?',
        en: 'Close without saving?',
    },
    ui_unsaved_desc: {
        id: 'Perubahan yang Anda ketik belum disimpan dan akan hilang.',
        en: 'The changes you typed are not saved and will be lost.',
    },
    ui_unsaved_discard: {
        id: 'Tutup tanpa menyimpan',
        en: 'Close without saving',
    },
    ui_unsaved_keep: { id: 'Lanjut mengisi', en: 'Keep editing' },
    ui_error_summary: {
        id: 'Belum tersimpan. Perbaiki isian berikut:',
        en: 'Not saved yet. Please fix the following:',
    },
    ui_delete_title: { id: 'Hapus {name}?', en: 'Delete {name}?' },
    ui_deleted: { id: '{name} sudah dihapus', en: '{name} has been deleted' },
    ui_delete_failed: {
        id: '{name} gagal dihapus. Silakan coba lagi.',
        en: '{name} could not be deleted. Please try again.',
    },
    err_required: { id: 'Harus diisi.', en: 'Please fill this in.' },
    err_taken: {
        id: 'Sudah dipakai. Isi dengan yang lain.',
        en: 'Already in use. Please enter another one.',
    },
    err_choice: {
        id: 'Pilihan ini tidak tersedia. Pilih yang lain.',
        en: 'This choice is not available. Please pick another one.',
    },
    err_email: {
        id: 'Tulis alamat email yang benar, contoh: budi@example.com.',
        en: 'Enter a valid email address, e.g. john@example.com.',
    },
    err_url: {
        id: 'Tulis alamat web lengkap, diawali https://',
        en: 'Enter a full web address, starting with https://',
    },
    err_integer: {
        id: 'Isi dengan angka bulat, tanpa koma.',
        en: 'Enter a whole number.',
    },
    err_number: { id: 'Isi dengan angka saja.', en: 'Enter numbers only.' },
    err_image: {
        id: 'File harus berupa gambar, misalnya JPG atau PNG.',
        en: 'The file must be an image, such as JPG or PNG.',
    },
    err_max_kilobytes: {
        id: 'Ukuran file terlalu besar, maksimal {value} KB.',
        en: 'The file is too large, the limit is {value} KB.',
    },
    err_upload: {
        id: 'File gagal diunggah. Coba lagi atau pilih file yang lebih kecil.',
        en: 'The file could not be uploaded. Try again or choose a smaller file.',
    },
    err_image_store: {
        id: 'Foto belum bisa disimpan. Coba lagi nanti.',
        en: 'The photo could not be stored. Please try again later.',
    },
    err_max_chars: {
        id: 'Terlalu panjang, maksimal {value} huruf.',
        en: 'Too long, the limit is {value} characters.',
    },
    err_min_chars: {
        id: 'Terlalu pendek, minimal {value} huruf.',
        en: 'Too short, use at least {value} characters.',
    },
    err_max: {
        id: 'Terlalu besar, maksimal {value}.',
        en: 'Too high, the limit is {value}.',
    },
    err_min: {
        id: 'Terlalu kecil, minimal {value}.',
        en: 'Too low, the minimum is {value}.',
    },
    err_confirmed: {
        id: 'Kedua isian tidak sama. Ketik ulang.',
        en: 'The two entries do not match. Please type it again.',
    },
    err_date: {
        id: 'Isi tanggal atau jam yang benar.',
        en: 'Enter a valid date or time.',
    },
    err_date_after: {
        id: 'Tanggal ini sudah lewat. Pilih tanggal lain.',
        en: 'This date has passed. Please choose another one.',
    },
    inv_edit: { id: 'Ubah Suku Cadang', en: 'Edit Part' },
    inv_name: { id: 'Nama suku cadang', en: 'Part name' },
    inv_name_example: {
        id: 'Contoh: Filter Kabin Avanza',
        en: 'e.g. Avanza Cabin Filter',
    },
    inv_type: { id: 'Kategori', en: 'Category' },
    inv_type_example: { id: 'Contoh: Filter', en: 'e.g. Filter' },
    inv_price: { id: 'Harga jual (Rp)', en: 'Selling price (Rp)' },
    inv_price_hint: {
        id: 'Titik muncul sendiri. Contoh: 125.000',
        en: 'The dots appear by themselves. e.g. 125.000',
    },
    inv_stock: { id: 'Jumlah stok', en: 'Stock' },
    inv_stock_hint: {
        id: 'Jumlah barang yang ada sekarang. Contoh: 10',
        en: 'How many you have now. e.g. 10',
    },
    inv_photo: { id: 'Foto', en: 'Photo' },
    inv_photo_hint: {
        id: 'JPG atau PNG, maksimal 2 MB.',
        en: 'JPG or PNG, up to 2 MB.',
    },
    inv_public: { id: 'Di katalog', en: 'In catalogue' },
    inv_public_yes: { id: 'Ya', en: 'Yes' },
    inv_public_no: { id: 'Tidak', en: 'No' },
    inv_public_label: {
        id: 'Tampilkan di katalog',
        en: 'Show in the catalogue',
    },
    inv_public_hint: {
        id: 'Pelanggan bisa melihat barang ini di halaman suku cadang.',
        en: 'Customers can see this part on the spare parts page.',
    },
    inv_items: { id: '{count} barang', en: '{count} items' },
    inv_search: {
        id: 'Cari nama atau kategori',
        en: 'Search by name or category',
    },
    inv_filter_normal: { id: 'Stok cukup', en: 'Enough stock' },
    inv_photo_open: {
        id: 'Perbesar foto {name}',
        en: 'Enlarge the photo of {name}',
    },
    inv_sort_name_asc: { id: 'Nama, A ke Z', en: 'Name, A to Z' },
    inv_sort_name_desc: { id: 'Nama, Z ke A', en: 'Name, Z to A' },
    inv_sort_category_asc: { id: 'Kategori, A ke Z', en: 'Category, A to Z' },
    inv_sort_category_desc: { id: 'Kategori, Z ke A', en: 'Category, Z to A' },
    inv_sort_stock_asc: { id: 'Stok paling sedikit', en: 'Lowest stock' },
    inv_sort_stock_desc: { id: 'Stok paling banyak', en: 'Highest stock' },
    inv_sort_price_asc: { id: 'Harga termurah', en: 'Lowest price' },
    inv_sort_price_desc: { id: 'Harga termahal', en: 'Highest price' },
    inv_sort_id_asc: { id: 'Paling lama ditambahkan', en: 'Oldest first' },
    inv_sort_id_desc: { id: 'Paling baru ditambahkan', en: 'Newest first' },
    inv_empty: {
        id: 'Belum ada suku cadang. Tekan "Tambah Suku Cadang" untuk mulai.',
        en: 'No parts yet. Press "Add Part" to start.',
    },
    inv_not_found: {
        id: 'Tidak ada suku cadang yang cocok. Ubah kata pencarian atau pilihannya.',
        en: 'No matching parts. Change the search or the filter.',
    },
    inv_delete_desc: {
        id: 'Suku cadang ini hilang dari daftar stok dan katalog, dan tidak bisa dikembalikan dari halaman ini. Pesanan yang belum diverifikasi dan berisi barang ini harus diubah dulu.',
        en: 'This part disappears from the stock list and the catalogue, and cannot be restored from this page. Unverified orders that contain it must be edited first.',
    },
    // Backups
    bak_title: { id: 'Backup Data', en: 'Data Backup' },
    bak_desc: {
        id: 'Salinan data bengkel di Google Drive.',
        en: 'Copies of the workshop data on Google Drive.',
    },
    bak_now: { id: 'Backup sekarang', en: 'Back up now' },
    bak_running: { id: 'Sedang membuat backup...', en: 'Making a backup...' },
    bak_done: {
        id: 'Backup selesai dan tersimpan di Google Drive.',
        en: 'The backup is finished and saved on Google Drive.',
    },
    bak_busy: {
        id: 'Backup lain sedang berjalan. Coba lagi beberapa menit lagi.',
        en: 'Another backup is running. Try again in a few minutes.',
    },
    bak_failed: {
        id: 'Backup gagal. Periksa internet, lalu coba lagi. Kalau tetap gagal, penyebabnya tercatat di storage/logs/laravel.log.',
        en: 'The backup failed. Check the internet, then try again. If it keeps failing, the cause is in storage/logs/laravel.log.',
    },
    bak_date: { id: 'Dibuat', en: 'Made on' },
    bak_size: { id: 'Ukuran', en: 'Size' },
    bak_download: { id: 'Unduh', en: 'Download' },
    bak_download_failed: {
        id: 'Backup tidak bisa diunduh dari Google Drive. Periksa internet, lalu coba lagi.',
        en: 'The backup could not be downloaded from Google Drive. Check the internet, then try again.',
    },
    bak_download_unencrypted: {
        id: 'Backup ini tidak diunduh karena tidak terkunci dengan kata sandi atau filenya rusak. Buat backup baru, lalu unduh yang itu.',
        en: 'This backup was not downloaded, because it is not locked with a password or the file is damaged. Make a new backup and download that one.',
    },
    bak_loading: {
        id: 'Mengambil daftar dari Google Drive...',
        en: 'Getting the list from Google Drive...',
    },
    bak_no_list: {
        id: 'Daftar backup tidak bisa diambil dari Google Drive.',
        en: 'The list of backups could not be loaded from Google Drive.',
    },
    bak_empty: {
        id: 'Belum ada backup. Tekan "Backup sekarang" untuk membuat yang pertama.',
        en: 'No backups yet. Press "Back up now" to make the first one.',
    },
    bak_about: { id: 'Yang perlu diketahui', en: 'Good to know' },
    bak_about_daily: {
        id: 'Backup otomatis dijadwalkan setiap hari pukul {time}. Komputer, database, dan internet harus menyala pada jam itu.',
        en: 'An automatic backup is planned every day at {time}. The computer, the database and the internet must be on at that time.',
    },
    bak_about_content: {
        id: 'Isinya semua data bengkel. Foto yang tersimpan di Google Drive tidak ikut.',
        en: 'It holds all workshop data. Photos that are stored on Google Drive are not included.',
    },
    bak_about_password: {
        id: 'File yang diunduh hanya bisa dibuka dengan kata sandi backup (BACKUP_ARCHIVE_PASSWORD di file .env). Simpan kata sandi itu juga di luar komputer ini.',
        en: 'A downloaded file only opens with the backup password (BACKUP_ARCHIVE_PASSWORD in the .env file). Keep that password outside this computer too.',
    },
    bak_about_restore: {
        id: 'Mengembalikan data tidak bisa dari halaman ini. Caranya ada di readme.md.',
        en: 'Data cannot be restored from this page. The steps are in readme.md.',
    },
    // Stock history of a part
    his_open: { id: 'Riwayat', en: 'History' },
    his_title: { id: 'Riwayat Stok', en: 'Stock History' },
    his_back: { id: 'Daftar stok', en: 'Stock list' },
    his_now: { id: 'Stok sekarang', en: 'Stock now' },
    his_what: { id: 'Keterangan', en: 'What happened' },
    his_date: { id: 'Tanggal', en: 'Date' },
    his_change: { id: 'Perubahan', en: 'Change' },
    his_after: { id: 'Sisa stok', en: 'Stock after' },
    his_user: { id: 'Oleh', en: 'By' },
    his_service: {
        id: 'Dipakai di servis {number}',
        en: 'Used in service {number}',
    },
    his_service_back: {
        id: 'Dikembalikan dari servis {number}',
        en: 'Returned from service {number}',
    },
    his_order: {
        id: 'Terjual di pesanan {number}',
        en: 'Sold in order {number}',
    },
    his_manual: { id: 'Stok diubah manual', en: 'Stock changed by hand' },
    his_new: { id: 'Stok awal', en: 'Starting stock' },
    his_deleted: { id: 'sudah dihapus', en: 'deleted' },
    his_unknown: { id: 'Tidak tercatat', en: 'Not recorded' },
    his_empty: {
        id: 'Belum ada perubahan stok yang tercatat untuk barang ini.',
        en: 'No stock changes have been recorded for this part yet.',
    },
    // Admin lists
    ui_date_from: { id: 'Dari tanggal', en: 'From date' },
    ui_date_to: { id: 'Sampai tanggal', en: 'To date' },
    ui_filters_open: { id: 'Filter dan urutkan', en: 'Filter and sort' },
    ui_filters_close: { id: 'Tutup filter', en: 'Hide filters' },
    ui_reset_filters: { id: 'Hapus pencarian', en: 'Clear search' },
    ui_show: { id: 'Tampilkan', en: 'Show' },
    ui_detail: { id: 'Detail', en: 'Details' },
    ui_not_filled: { id: 'Belum diisi', en: 'Not filled in' },
    invoice_print: { id: 'Cetak invoice', en: 'Print invoice' },
    invoice_download: { id: 'Unduh invoice', en: 'Download invoice' },
    invoice_share: { id: 'Bagikan invoice', en: 'Share invoice' },
    invoice_preparing: {
        id: 'Menyiapkan invoice...',
        en: 'Preparing the invoice...',
    },
    invoice_downloaded: {
        id: 'Invoice sudah diunduh',
        en: 'Invoice downloaded',
    },
    invoice_failed: {
        id: 'Invoice gagal dibuat. Silakan coba lagi.',
        en: 'The invoice could not be made. Please try again.',
    },
    invoice_share_unsupported: {
        id: 'Browser ini tidak bisa membagikan file. Pakai "Unduh invoice", lalu kirim filenya.',
        en: 'This browser cannot share files. Use "Download invoice" and send the file.',
    },
    sort_date_desc: { id: 'Tanggal terbaru', en: 'Newest date' },
    sort_date_asc: { id: 'Tanggal terlama', en: 'Oldest date' },
    sort_added_desc: { id: 'Terbaru', en: 'Newest first' },
    sort_added_asc: { id: 'Terlama', en: 'Oldest first' },
    sort_customer_asc: {
        id: 'Pelanggan, A ke Z',
        en: 'Customer, A to Z',
    },
    sort_customer_desc: {
        id: 'Pelanggan, Z ke A',
        en: 'Customer, Z to A',
    },
    sort_owner_asc: { id: 'Pemilik, A ke Z', en: 'Owner, A to Z' },
    sort_owner_desc: { id: 'Pemilik, Z ke A', en: 'Owner, Z to A' },
    sort_mechanic_asc: {
        id: 'Mekanik, A ke Z',
        en: 'Mechanic, A to Z',
    },
    sort_mechanic_desc: {
        id: 'Mekanik, Z ke A',
        en: 'Mechanic, Z to A',
    },
    sort_plate_asc: { id: 'Nomor polisi, A ke Z', en: 'License plate, A to Z' },
    sort_plate_desc: {
        id: 'Nomor polisi, Z ke A',
        en: 'License plate, Z to A',
    },
    sort_brand_asc: { id: 'Merek, A ke Z', en: 'Brand, A to Z' },
    sort_brand_desc: { id: 'Merek, Z ke A', en: 'Brand, Z to A' },
    sort_status_asc: { id: 'Status, antre dulu', en: 'Status, waiting first' },
    sort_status_desc: { id: 'Status, selesai dulu', en: 'Status, done first' },
    sort_amount_desc: { id: 'Jumlah terbesar', en: 'Highest amount' },
    sort_amount_asc: { id: 'Jumlah terkecil', en: 'Lowest amount' },
    sort_total_desc: { id: 'Total terbesar', en: 'Highest total' },
    sort_total_asc: { id: 'Total terkecil', en: 'Lowest total' },
    sort_id_desc: { id: 'Nomor terbesar', en: 'Highest number' },
    sort_id_asc: { id: 'Nomor terkecil', en: 'Lowest number' },
    sort_cars_desc: { id: 'Mobil paling banyak', en: 'Most cars' },
    sort_cars_asc: { id: 'Mobil paling sedikit', en: 'Fewest cars' },
    svc_title: { id: 'Daftar Servis', en: 'Service List' },
    svc_desc: {
        id: 'Catat servis, pantau pengerjaannya, dan terima pembayaran.',
        en: 'Record services, follow the work and take payments.',
    },
    svc_total: { id: 'Total', en: 'Total' },
    svc_number: { id: 'Nomor', en: 'Number' },
    svc_job: { id: 'Pekerjaan', en: 'Work' },
    svc_bill: { id: 'Tagihan', en: 'Bill' },
    svc_status_antri: { id: 'Antre', en: 'Waiting' },
    svc_status_proses: { id: 'Dikerjakan', en: 'In progress' },
    svc_status_selesai: { id: 'Selesai', en: 'Done' },
    svc_status_batal: { id: 'Dibatalkan', en: 'Cancelled' },
    svc_paid: { id: 'Lunas', en: 'Paid' },
    svc_unpaid: { id: 'Belum lunas', en: 'Not paid' },
    svc_left_to_pay: { id: 'Sisa {amount}', en: '{amount} left to pay' },
    svc_no_bill: { id: 'Belum ada biaya', en: 'No charge yet' },
    svc_customer_gone: {
        id: 'Pelanggan sudah dihapus',
        en: 'Customer deleted',
    },
    svc_car_gone: { id: 'Mobil sudah dihapus', en: 'Car deleted' },
    svc_mechanic_gone: {
        id: 'Akun mekanik sudah dihapus',
        en: 'Mechanic account deleted',
    },
    svc_search: {
        id: 'Cari nama, telepon, nomor polisi, mobil, mekanik, atau pekerjaan',
        en: 'Search by name, phone, license plate, car, mechanic or job',
    },
    svc_empty: {
        id: 'Belum ada servis. Tekan "Servis Baru" untuk mulai.',
        en: 'No services yet. Press "New Service" to start.',
    },
    svc_not_found: {
        id: 'Tidak ada servis yang cocok. Ubah kata pencarian atau pilihannya.',
        en: 'No matching services. Change the search or the filter.',
    },
    svc_pay: { id: 'Bayar', en: 'Pay' },
    svc_unpay: { id: 'Tandai belum lunas', en: 'Mark as not paid' },
    svc_pay_title: { id: 'Tandai {name} lunas?', en: 'Mark {name} as paid?' },
    svc_pay_desc: {
        id: 'Seluruh tagihan {total} dicatat sudah dibayar dan masuk ke pendapatan.',
        en: 'The full bill of {total} is recorded as paid and counted as income.',
    },
    svc_pay_partial_desc: {
        id: 'Baru dibayar {paid} dari {total}. Seluruh tagihan akan dicatat sudah dibayar dan masuk ke pendapatan.',
        en: '{paid} of {total} has been paid so far. The full bill will be recorded as paid and counted as income.',
    },
    svc_pay_confirm: { id: 'Tandai lunas', en: 'Mark as paid' },
    svc_pay_done: { id: '{name} sudah lunas', en: '{name} is paid' },
    svc_unpay_title: {
        id: 'Tandai {name} belum lunas?',
        en: 'Mark {name} as not paid?',
    },
    svc_unpay_desc: {
        id: 'Pembayaran {paid} dihapus dari catatan dan dari pendapatan. Tagihannya tetap ada.',
        en: 'The payment of {paid} is removed from the records and from the income. The bill stays.',
    },
    svc_unpay_done: {
        id: '{name} ditandai belum lunas',
        en: '{name} is marked as not paid',
    },
    svc_pay_failed: {
        id: 'Status pembayaran gagal diubah. Silakan coba lagi.',
        en: 'The payment status could not be changed. Please try again.',
    },
    cus_title: { id: 'Daftar Pelanggan', en: 'Customer List' },
    cus_desc: {
        id: 'Data pelanggan dan mobil mereka.',
        en: 'Customers and their cars.',
    },
    cus_total: { id: 'Pelanggan', en: 'Customers' },
    cus_cars: { id: 'Mobil', en: 'Cars' },
    cus_new: { id: 'Baru bulan ini', en: 'New this month' },
    cus_name: { id: 'Nama pelanggan', en: 'Customer name' },
    cus_contact: { id: 'Kontak', en: 'Contact' },
    cus_car_list: { id: 'Mobil', en: 'Cars' },
    cus_joined: { id: 'Terdaftar', en: 'Registered' },
    cus_no_cars: { id: 'Belum ada mobil', en: 'No cars yet' },
    cus_gender_empty: {
        id: 'Jenis kelamin belum diisi',
        en: 'Gender not filled in',
    },
    cus_phone_empty: { id: 'Telepon belum diisi', en: 'No phone number' },
    cus_email_empty: { id: 'Email belum diisi', en: 'No email' },
    cus_search: {
        id: 'Cari nama, telepon, atau email',
        en: 'Search by name, phone or email',
    },
    cus_empty: {
        id: 'Belum ada pelanggan. Tekan "Tambah Pelanggan" untuk mulai.',
        en: 'No customers yet. Press "Add Customer" to start.',
    },
    cus_not_found: {
        id: 'Tidak ada pelanggan yang cocok. Ubah kata pencarian atau pilihannya.',
        en: 'No matching customers. Change the search or the filter.',
    },
    car_title: { id: 'Daftar Mobil', en: 'Car List' },
    car_desc: {
        id: 'Mobil pelanggan dan riwayat servisnya.',
        en: "Customers' cars and their service history.",
    },
    car_total: { id: 'Semua mobil', en: 'All cars' },
    car_serviced: { id: 'Pernah diservis', en: 'Serviced before' },
    car_name: { id: 'Mobil', en: 'Car' },
    car_plate: { id: 'Nomor polisi', en: 'License plate' },
    car_history: { id: 'Riwayat servis', en: 'Service history' },
    car_no_history: { id: 'Belum pernah diservis', en: 'Not serviced yet' },
    car_more_history: {
        id: 'Servis sebelumnya: {count}',
        en: 'Earlier services: {count}',
    },
    car_search: {
        id: 'Cari nomor polisi, merek, model, atau pemilik',
        en: 'Search by license plate, brand, model or owner',
    },
    car_empty: {
        id: 'Belum ada mobil. Tekan "Tambah Mobil" untuk mulai.',
        en: 'No cars yet. Press "Add Car" to start.',
    },
    car_not_found: {
        id: 'Tidak ada mobil yang cocok. Ubah kata pencariannya.',
        en: 'No matching cars. Change the search.',
    },
    usr_title: { id: 'Daftar Pengguna', en: 'User List' },
    usr_desc: {
        id: 'Akun admin dan mekanik yang bisa masuk ke halaman ini.',
        en: 'Admin and mechanic accounts that can use these pages.',
    },
    usr_role: { id: 'Peran', en: 'Role' },
    usr_role_admin: { id: 'Admin', en: 'Admin' },
    usr_role_mekanik: { id: 'Mekanik', en: 'Mechanic' },
    usr_you: { id: 'Anda', en: 'You' },
    usr_created: { id: 'Dibuat', en: 'Created' },
    usr_empty: { id: 'Belum ada pengguna.', en: 'No users yet.' },
    sell_title: { id: 'Penjualan Suku Cadang', en: 'Parts Sales' },
    sell_desc: {
        id: 'Periksa pesanan suku cadang, lalu verifikasi atau batalkan.',
        en: 'Check part orders, then verify or cancel them.',
    },
    sell_order_name: {
        id: 'Pesanan #{id} ({name})',
        en: 'Order #{id} ({name})',
    },
    sell_no_items: {
        id: 'Barangnya sudah dihapus dari stok',
        en: 'The parts have been deleted from the stock',
    },
    sell_search: {
        id: 'Cari nama, telepon, alamat, nomor pesanan, atau suku cadang',
        en: 'Search by name, phone, address, order number or part',
    },
    sell_not_found: {
        id: 'Tidak ada pesanan yang cocok. Ubah kata pencarian atau pilihannya.',
        en: 'No matching orders. Change the search or the filter.',
    },
    sell_empty: {
        id: 'Belum ada pesanan suku cadang.',
        en: 'No part orders yet.',
    },
    sell_verify_title: {
        id: 'Verifikasi pesanan #{id} ({name})?',
        en: 'Verify order #{id} ({name})?',
    },
    sell_verify_desc: {
        id: 'Stok barang dikurangi sesuai pesanan dan {total} dicatat lunas. Setelah itu pesanan tidak bisa diubah atau dibatalkan.',
        en: 'The stock goes down by the ordered amounts and {total} is recorded as paid. After that the order cannot be edited or cancelled.',
    },
    sell_verify_done: {
        id: 'Pesanan #{id} sudah diverifikasi',
        en: 'Order #{id} has been verified',
    },
    sell_verify_failed: {
        id: 'Pesanan #{id} gagal diverifikasi. Silakan coba lagi.',
        en: 'Order #{id} could not be verified. Please try again.',
    },
    sell_cancel_order: { id: 'Batalkan pesanan', en: 'Cancel order' },
    sell_cancel_title: {
        id: 'Batalkan pesanan #{id} ({name})?',
        en: 'Cancel order #{id} ({name})?',
    },
    sell_cancel_desc: {
        id: 'Pesanan ini tidak bisa diproses lagi. Stok barang tidak berubah.',
        en: 'This order can no longer be processed. The stock does not change.',
    },
    sell_cancel_keep: { id: 'Kembali', en: 'Go back' },
    sell_cancel_done: {
        id: 'Pesanan #{id} sudah dibatalkan',
        en: 'Order #{id} has been cancelled',
    },
    sell_cancel_failed: {
        id: 'Pesanan #{id} gagal dibatalkan. Silakan coba lagi.',
        en: 'Order #{id} could not be cancelled. Please try again.',
    },
    inv_title: { id: 'Stok Suku Cadang', en: 'Parts Stock' },
    // Admin forms
    err_line_count: {
        id: 'Terlalu banyak baris, maksimal {value}.',
        en: 'Too many lines, the limit is {value}.',
    },
    err_total: {
        id: 'Totalnya terlalu besar. Periksa jumlah dan harganya.',
        en: 'The total is too large. Check the quantities and prices.',
    },
    err_own_role: {
        id: 'Peran akun Anda sendiri tidak bisa diubah.',
        en: 'You cannot change the role of your own account.',
    },
    err_password: {
        id: 'Kata sandi harus berisi huruf besar, huruf kecil, angka, dan simbol.',
        en: 'The password needs an upper case letter, a lower case letter, a number and a symbol.',
    },
    err_password_leaked: {
        id: 'Kata sandi ini pernah bocor di internet. Pilih yang lain.',
        en: 'This password has appeared in a data leak. Please choose another one.',
    },
    ui_price_unclear: {
        id: 'Harga ini tidak jelas. Tulis seperti 125.000, paling banyak 10 angka.',
        en: 'This price is not clear. Write it like 125.000, with at most 10 digits.',
    },
    ui_line_total: { id: 'Subtotal', en: 'Subtotal' },
    ui_line_qty: { id: 'Jumlah', en: 'Quantity' },
    ui_line_price: { id: 'Harga satuan', en: 'Unit price' },
    ui_line_field: { id: '{line}, {field}', en: '{line}, {field}' },
    ui_phone_dash: {
        id: 'Tanda "-" berarti belum diisi.',
        en: 'A "-" means not filled in.',
    },
    ui_example_phone: { id: 'Contoh: 081234567890', en: 'e.g. 081234567890' },
    ui_password_hint: {
        id: 'Minimal 12 karakter, dengan huruf besar, huruf kecil, angka, dan simbol.',
        en: 'At least 12 characters, with upper and lower case letters, a number and a symbol.',
    },
    ui_password_keep: {
        id: 'Kosongkan kalau kata sandinya tidak diganti.',
        en: 'Leave empty to keep the current password.',
    },
    svc_edit: { id: 'Ubah Servis', en: 'Edit Service' },
    svc_section_car: { id: 'Mobil dan pelanggan', en: 'Car and customer' },
    svc_section_work: { id: 'Pekerjaan', en: 'Work' },
    svc_car_mode: { id: 'Mobil yang diservis', en: 'Car to service' },
    svc_car_known: { id: 'Mobil terdaftar', en: 'Registered car' },
    svc_car_new: { id: 'Mobil baru', en: 'New car' },
    svc_owner_mode: { id: 'Pemilik mobil', en: 'Car owner' },
    svc_car_pick: { id: 'Pilih mobil', en: 'Choose a car' },
    svc_car_pick_hint: {
        id: 'Ketik nomor polisi, merek, atau nama pemilik untuk mencari.',
        en: 'Type a license plate, brand or owner to search.',
    },
    svc_customer_later: {
        id: 'Jenis kelamin dan alamat bisa dilengkapi nanti di halaman Pelanggan.',
        en: 'Gender and address can be added later on the Customers page.',
    },
    svc_date: { id: 'Tanggal servis', en: 'Service date' },
    svc_labour: { id: 'Jasa', en: 'Labour' },
    svc_labour_hint: {
        id: 'Tulis nama, jumlah, dan harga setiap jasa. Kalau gratis, isi harga 0.',
        en: 'Enter a name, quantity and price for each job. If it is free, enter 0.',
    },
    svc_labour_line: { id: 'Jasa {number}', en: 'Job {number}' },
    svc_labour_name: { id: 'Nama jasa', en: 'Job' },
    svc_labour_example: { id: 'Contoh: Isi freon', en: 'e.g. Freon refill' },
    svc_labour_add: { id: 'Tambah jasa', en: 'Add labour' },
    svc_labour_needed: {
        id: 'Tambahkan minimal satu jasa.',
        en: 'Add at least one job.',
    },
    svc_labour_decimals: {
        id: 'Harga jasa harus rupiah bulat, tanpa angka di belakang koma.',
        en: 'The labour price must be in whole rupiah, without decimals.',
    },
    svc_parts: { id: 'Suku cadang', en: 'Parts' },
    svc_parts_hint: {
        id: 'Stok berkurang begitu servis disimpan, dan kembali kalau servisnya dibatalkan. Boleh kosong. Kalau gratis, isi harga 0.',
        en: 'The stock goes down when you save, and comes back if the service is cancelled. May stay empty. If a part is free, enter 0 as its price.',
    },
    svc_part_line: { id: 'Suku cadang {number}', en: 'Part {number}' },
    svc_part_pick: { id: 'Nama barang', en: 'Part' },
    svc_part_add: { id: 'Tambah suku cadang', en: 'Add a part' },
    svc_total_changed: {
        id: 'Total yang tersimpan {saved}, tetapi baris di bawah berjumlah {lines}. Setelah disimpan, totalnya mengikuti baris di bawah.',
        en: 'The saved total is {saved}, but the lines below add up to {lines}. After saving, the total follows the lines below.',
    },
    cus_edit: { id: 'Ubah Pelanggan', en: 'Edit Customer' },
    cus_created: {
        id: '{name} sudah ditambahkan',
        en: '{name} has been added',
    },
    cus_updated: {
        id: 'Data {name} sudah disimpan',
        en: 'The details of {name} are saved',
    },
    cus_missing: {
        id: 'Data pelanggan ini belum lengkap. Isi dulu sebelum menyimpan: {fields}.',
        en: 'This customer is not complete. Fill in before saving: {fields}.',
    },
    cus_account: { id: 'Akun untuk masuk', en: 'Login account' },
    cus_password_hint: {
        id: 'Boleh dikosongkan. Pelanggan bisa membuat sendiri lewat "Lupa kata sandi".',
        en: 'May stay empty. The customer can set one through "Forgot password".',
    },
    car_edit: { id: 'Ubah Mobil', en: 'Edit Car' },
    car_brand: { id: 'Merek', en: 'Brand' },
    car_model_name: { id: 'Model', en: 'Model' },
    car_year: { id: 'Tahun', en: 'Year' },
    car_color: { id: 'Warna', en: 'Colour' },
    car_owner_known: { id: 'Pelanggan terdaftar', en: 'Registered customer' },
    car_owner_new: { id: 'Pelanggan baru', en: 'New customer' },
    car_owner: { id: 'Pemilik', en: 'Owner' },
    car_owner_hint: {
        id: 'Ketik nama atau nomor telepon untuk mencari.',
        en: 'Type a name or phone number to search.',
    },
    car_section: { id: 'Data mobil', en: 'Car details' },
    car_brand_example: { id: 'Contoh: Toyota', en: 'e.g. Toyota' },
    car_model_example: { id: 'Contoh: Avanza', en: 'e.g. Avanza' },
    car_plate_example: { id: 'Contoh: B 1234 CD', en: 'e.g. B 1234 CD' },
    car_year_example: { id: 'Contoh: 2020', en: 'e.g. 2020' },
    car_color_example: { id: 'Contoh: Hitam', en: 'e.g. Black' },
    usr_edit: { id: 'Ubah Pengguna', en: 'Edit User' },
    usr_added: {
        id: 'Akun {name} sudah dibuat',
        en: 'The account of {name} has been created',
    },
    usr_updated: {
        id: 'Akun {name} sudah disimpan',
        en: 'The account of {name} is saved',
    },
    usr_own_password: {
        id: 'Untuk mengganti kata sandi Anda sendiri, buka halaman keamanan akun.',
        en: 'To change your own password, open the account security page.',
    },
    usr_own_password_link: {
        id: 'Ganti kata sandi di tab baru',
        en: 'Change your password in a new tab',
    },
    usr_username_hint: {
        id: 'Dipakai untuk masuk. Contoh: budisantoso',
        en: 'Used to log in. e.g. budisantoso',
    },
    sell_edit: { id: 'Ubah Pesanan', en: 'Edit Order' },
    sell_updated: {
        id: 'Pesanan #{id} sudah disimpan',
        en: 'Order #{id} is saved',
    },
    sell_items_needed: {
        id: 'Pesanan harus berisi minimal satu barang.',
        en: 'An order needs at least one part.',
    },
    bkg_car_hint: {
        id: 'Contoh: Daihatsu Ayla 2022',
        en: 'e.g. Daihatsu Ayla 2022',
    },
    bkg_created: {
        id: 'Booking {name} sudah dibuat',
        en: 'The booking for {name} has been created',
    },
    booking_err_reschedule: {
        id: 'Booking {name} tidak bisa dipindah ke tanggal yang sudah lewat.',
        en: 'The booking for {name} cannot be moved to a past date.',
    },
    svc_delete_desc: {
        id: 'Servis ini hilang dari daftar, dari riwayat mobil, dan dari pendapatan, dan tidak bisa dikembalikan dari halaman ini. Suku cadangnya dikembalikan ke stok. Kalau servisnya hanya batal, tekan "Ubah" dan ganti statusnya.',
        en: 'This service disappears from the list, the car\'s history and the income, and cannot be brought back from this page. Its parts go back into the stock. If it was only cancelled, press "Edit" and change the status.',
    },
    cus_delete_desc: {
        id: 'Data pelanggan ini hilang dari daftar dan orangnya tidak bisa masuk ke akunnya lagi. Data ini tidak bisa dikembalikan dari halaman ini, dan emailnya tidak bisa didaftarkan lagi.',
        en: 'This customer disappears from the list and can no longer log in. This cannot be undone from this page, and the email address cannot be registered again.',
    },
    cus_delete_cars_desc: {
        id: 'Data pelanggan ini dan {count} mobilnya hilang dari daftar, dan orangnya tidak bisa masuk ke akunnya lagi. Servis lama tetap ada, tetapi tanpa nama pelanggan dan mobil. Data ini tidak bisa dikembalikan dari halaman ini, dan email serta nomor polisinya tidak bisa didaftarkan lagi.',
        en: 'This customer and their cars ({count}) disappear from the lists, and the person can no longer log in. Old services stay, but without the customer and car. This cannot be undone from this page, and the email address and plate numbers cannot be registered again.',
    },
    usr_delete_desc: {
        id: 'Orang ini tidak bisa masuk lagi, dan akunnya tidak bisa dikembalikan dari halaman ini. Email dan username-nya tidak bisa dipakai untuk akun baru.',
        en: 'This person can no longer log in, and the account cannot be brought back from this page. The email address and username cannot be used for a new account.',
    },
    usr_delete_mechanic_desc: {
        id: 'Orang ini tidak bisa masuk lagi, dan namanya tidak tampil lagi pada servis yang pernah dikerjakan. Akunnya tidak bisa dikembalikan dari halaman ini, dan email serta username-nya tidak bisa dipakai untuk akun baru.',
        en: 'This person can no longer log in, and their name no longer shows on the services they worked on. The account cannot be brought back from this page, and the email address and username cannot be used for a new account.',
    },

    // A save or page without an answer, see lib/save-guard.ts
    fail_unsure: {
        id: 'Belum pasti tersimpan',
        en: 'We cannot tell if this was saved',
    },
    fail_not_saved: {
        id: 'Belum tersimpan',
        en: 'Not saved',
    },
    fail_not_found: {
        id: 'Data tidak ditemukan',
        en: 'Not found',
    },
    fail_slow_title: {
        id: 'Server belum menjawab',
        en: 'No answer from the server yet',
    },
    fail_slow: {
        id: 'Internet atau servernya sedang lambat. Sebaiknya tunggu dulu. Kalau Anda berhenti menunggu, perubahan ini mungkin tetap masuk.',
        en: 'The internet or the server is slow. It is best to wait. If you stop waiting, this change may still go through.',
    },
    fail_stop: {
        id: 'Berhenti menunggu',
        en: 'Stop waiting',
    },
    fail_stopped: {
        id: 'Server mungkin masih memproses perubahan ini. Tunggu satu menit, lalu lihat dulu data terbaru sebelum mencoba lagi.',
        en: 'The server may still be working on this change. Wait a minute, then look at the latest data before you try again.',
    },
    fail_connection: {
        id: 'Koneksi terputus sebelum server menjawab. Perubahan ini mungkin sudah masuk, mungkin juga belum. Periksa internet Anda, lalu lihat dulu data terbaru sebelum mencoba lagi.',
        en: 'The connection was lost before the server answered. This change may or may not have gone through. Check your internet, then look at the latest data before you try again.',
    },
    fail_interrupted: {
        id: 'Anda pindah halaman sebelum server menjawab. Perubahan tadi mungkin sudah masuk, mungkin juga belum. Buka lagi halaman sebelumnya untuk memeriksanya.',
        en: 'You left the page before the server answered. The last change may or may not have gone through. Open the previous page again to check.',
    },
    fail_server: {
        id: 'Ada gangguan di server. Perubahan ini mungkin sudah masuk, mungkin juga belum. Lihat dulu data terbaru sebelum mencoba lagi.',
        en: 'The server had a problem. This change may or may not have gone through. Look at the latest data before you try again.',
    },
    fail_session: {
        id: 'Percobaan ini tidak disimpan. Masuk lagi di tab baru, lalu kembali ke sini dan coba lagi. Kalau tadi koneksi sempat terputus, lihat dulu data terbaru.',
        en: 'This try was not saved. Log in again in a new tab, then come back here and try again. If the connection was lost before, look at the latest data first.',
    },
    fail_session_title: {
        id: 'Anda sudah keluar dari akun',
        en: 'You were logged out',
    },
    fail_forbidden: {
        id: 'Akun Anda tidak punya izin untuk ini. Hubungi admin bengkel.',
        en: 'Your account is not allowed to do this. Ask the workshop admin.',
    },
    fail_missing: {
        id: 'Data ini mungkin sudah dihapus. Muat ulang halaman untuk melihat data terbaru.',
        en: 'This record may have been deleted already. Reload the page to see the latest data.',
    },
    fail_too_large: {
        id: 'File atau fotonya terlalu besar. Pilih yang lebih kecil, lalu coba lagi.',
        en: 'The file or photo is too large. Choose a smaller one and try again.',
    },
    fail_busy: {
        id: 'Terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.',
        en: 'Too many tries. Wait a minute, then try again.',
    },
    fail_check: {
        id: 'Lihat data terbaru di tab baru',
        en: 'See the latest data in a new tab',
    },
    fail_login: {
        id: 'Masuk lagi di tab baru',
        en: 'Log in again in a new tab',
    },
    fail_load_title: {
        id: 'Halaman gagal dimuat',
        en: 'The page could not be loaded',
    },
    fail_load_server: {
        id: 'Ada gangguan di server. Tunggu sebentar, lalu coba lagi.',
        en: 'The server had a problem. Wait a moment, then try again.',
    },
    fail_load: {
        id: 'Periksa internet Anda, lalu coba lagi. Yang tampil di layar mungkin bukan data terbaru.',
        en: 'Check your internet, then try again. What you see may not be the latest data.',
    },

    // Booking queue
    bkg_confirm: {
        id: 'Konfirmasi booking',
        en: 'Confirm booking',
    },
    bkg_confirmed: {
        id: 'Booking {name} sudah dikonfirmasi',
        en: 'The booking for {name} is confirmed',
    },
    bkg_cancel: {
        id: 'Batalkan booking',
        en: 'Cancel booking',
    },
    bkg_cancel_title: {
        id: 'Batalkan booking {name}?',
        en: 'Cancel the booking for {name}?',
    },
    bkg_cancel_desc: {
        id: '{date}, jam {time}. Booking ini tetap terlihat dengan status batal dan tidak bisa diaktifkan lagi dari halaman ini. Pelanggan tidak diberi tahu otomatis, jadi hubungi sendiri: {phone}.',
        en: '{date} at {time}. The booking stays visible as cancelled and cannot be made active again from this page. The customer is not told automatically, so contact them yourself: {phone}.',
    },
    bkg_cancelled: {
        id: 'Booking {name} sudah dibatalkan',
        en: 'The booking for {name} is cancelled',
    },
    bkg_status_failed: {
        id: 'Status booking {name} gagal diubah. Silakan coba lagi.',
        en: 'The status of the booking for {name} could not be changed. Please try again.',
    },
    bkg_earlier: {
        id: 'Pindah ke hari sebelumnya',
        en: 'Move to the day before',
    },
    bkg_later: {
        id: 'Pindah ke hari berikutnya',
        en: 'Move to the next day',
    },
    bkg_moved: {
        id: 'Booking {name} dipindah ke {date}',
        en: 'The booking for {name} is moved to {date}',
    },

    // Gallery
    gal_add: {
        id: 'Tambah Foto',
        en: 'Add Photo',
    },
    gal_edit: {
        id: 'Ubah Foto',
        en: 'Edit Photo',
    },
    gal_photo: {
        id: 'Foto',
        en: 'Photo',
    },
    gal_photo_name: {
        id: 'Foto #{id}',
        en: 'Photo #{id}',
    },
    gal_photo_hint: {
        id: 'File gambar, maksimal 2 MB.',
        en: 'An image file of up to 2 MB.',
    },
    gal_title: {
        id: 'Judul',
        en: 'Title',
    },
    gal_added: {
        id: 'Foto sudah ditambahkan',
        en: 'The photo has been added',
    },
    gal_updated: {
        id: 'Perubahan foto sudah disimpan',
        en: 'The changes to the photo are saved',
    },
    gal_delete_desc: {
        id: 'Foto ini hilang dari galeri di website dan filenya ikut dihapus, jadi tidak bisa dikembalikan.',
        en: 'This photo disappears from the gallery on the website and its file is deleted too, so it cannot be brought back.',
    },

    // Landing page services and workshop settings
    lsv_delete_desc: {
        id: 'Layanan ini hilang dari daftar di bawah, tetapi masih tampil di website sampai Anda menekan "Perbarui Semua Layanan". Setelah itu teks dan fotonya dihapus dan tidak bisa dikembalikan.',
        en: 'This service disappears from the list below, but stays on the website until you press "Update All Services". After that its text and photo are deleted and cannot be brought back.',
    },
    lsv_unsaved: {
        id: 'Ada perubahan yang belum disimpan.',
        en: 'There are changes that are not saved yet.',
    },
    lsv_saved: {
        id: 'Layanan di website sudah diperbarui',
        en: 'The services on the website are updated',
    },
    dash_saved: {
        id: 'Pengaturan sudah disimpan',
        en: 'The settings are saved',
    },

    // Workshop open or closed, on the dashboard
    store_open: {
        id: 'Bengkel buka',
        en: 'Workshop open',
    },
    store_closed: {
        id: 'Bengkel tutup',
        en: 'Workshop closed',
    },
    store_set_open: {
        id: 'Tandai buka',
        en: 'Mark as open',
    },
    store_set_closed: {
        id: 'Tandai tutup',
        en: 'Mark as closed',
    },
    store_opened: {
        id: 'Bengkel ditandai buka sampai tengah malam. Jam buka biasa berlaku lagi besok.',
        en: 'The workshop is marked as open until midnight. The normal opening hours apply again tomorrow.',
    },
    store_closed_done: {
        id: 'Bengkel ditandai tutup sampai tengah malam. Jam buka biasa berlaku lagi besok.',
        en: 'The workshop is marked as closed until midnight. The normal opening hours apply again tomorrow.',
    },
    store_failed: {
        id: 'Status bengkel gagal diubah. Silakan coba lagi.',
        en: 'The workshop status could not be changed. Please try again.',
    },

    // Own account
    flash_profile_updated: {
        id: 'Profil sudah disimpan',
        en: 'Your profile is saved',
    },
    flash_password_updated: {
        id: 'Kata sandi sudah diganti',
        en: 'Your password is changed',
    },
    own_delete: {
        id: 'Hapus akun',
        en: 'Delete account',
    },
    own_delete_intro: {
        id: 'Kalau dihapus, akun Anda tidak bisa dipakai lagi.',
        en: 'Once deleted, your account can no longer be used.',
    },
    own_delete_title: {
        id: 'Hapus akun Anda?',
        en: 'Delete your account?',
    },
    own_delete_desc: {
        id: 'Anda langsung keluar dan tidak bisa masuk lagi. Email dan username Anda tidak bisa dipakai untuk akun baru, dan Anda tidak bisa mengembalikan akun ini sendiri. Riwayat servis tetap disimpan bengkel.',
        en: 'You are logged out at once and cannot log in again. Your email address and username cannot be used for a new account, and you cannot bring this account back yourself. The workshop keeps the service history.',
    },
    own_delete_password_hint: {
        id: 'Isi kata sandi Anda untuk memastikan ini memang Anda.',
        en: 'Enter your password, so we know it is you.',
    },
    own_deleted: {
        id: 'Akun Anda sudah dihapus',
        en: 'Your account has been deleted',
    },
    tfa_disable: {
        id: 'Matikan kode login',
        en: 'Turn off login codes',
    },
    tfa_disable_title: {
        id: 'Matikan kode login (2FA)?',
        en: 'Turn off login codes (2FA)?',
    },
    tfa_disable_desc: {
        id: 'Setelah ini cukup kata sandi untuk masuk, jadi akun Anda kurang aman. Kode cadangan Anda tidak berlaku lagi. Untuk memakainya lagi, Anda harus mengatur ulang aplikasi di ponsel.',
        en: 'After this, a password alone is enough to log in, so your account is less safe. Your recovery codes stop working. To use login codes again, you have to set up the app on your phone again.',
    },
    tfa_disabled: {
        id: 'Kode login sudah dimatikan',
        en: 'Login codes are turned off',
    },
    tfa_renew: {
        id: 'Buat kode baru',
        en: 'Make new codes',
    },
    tfa_renew_title: {
        id: 'Buat kode cadangan baru?',
        en: 'Make new recovery codes?',
    },
    tfa_renew_desc: {
        id: 'Semua kode cadangan lama langsung tidak berlaku, juga yang sudah Anda catat atau cetak. Simpan kode yang baru.',
        en: 'All old recovery codes stop working at once, also the ones you wrote down or printed. Keep the new codes.',
    },
    tfa_renewed: {
        id: 'Kode cadangan baru sudah dibuat. Simpan di tempat aman.',
        en: 'The new recovery codes are ready. Keep them in a safe place.',
    },

    // Frame of the admin pages
    nav_menu: { id: 'Menu', en: 'Menu' },
    nav_menu_desc: { id: 'Pindah ke halaman lain.', en: 'Go to another page.' },
    nav_open: { id: 'Buka menu', en: 'Open the menu' },
    nav_close: { id: 'Kecilkan menu', en: 'Make the menu smaller' },
    nav_breadcrumbs: { id: 'Posisi halaman', en: 'Where you are' },
    nav_daily: { id: 'Bengkel', en: 'Workshop' },
    nav_website: { id: 'Website', en: 'Website' },
    nav_services: { id: 'Servis', en: 'Services' },
    nav_user_menu: { id: 'Menu akun', en: 'Account menu' },
    nav_account_settings: { id: 'Pengaturan akun', en: 'Account settings' },
    theme_light: { id: 'Terang', en: 'Light' },
    theme_dark: { id: 'Gelap', en: 'Dark' },
    theme_to_light: {
        id: 'Terang: pakai tampilan terang',
        en: 'Light: use the light look',
    },
    theme_to_dark: {
        id: 'Gelap: pakai tampilan gelap',
        en: 'Dark: use the dark look',
    },
    lsv_title: { id: 'Layanan di Website', en: 'Website Services' },
    gal_page_title: { id: 'Galeri Foto', en: 'Photo Gallery' },
    ui_leave_title: {
        id: 'Tinggalkan halaman tanpa menyimpan?',
        en: 'Leave this page without saving?',
    },
    ui_leave: { id: 'Tinggalkan halaman', en: 'Leave the page' },

    // Dashboard
    dash_revenue_month: { id: 'Pendapatan bulan ini', en: 'Income this month' },
    dash_customers_month: {
        id: 'Pelanggan baru bulan ini',
        en: 'New customers this month',
    },
    dash_change_up: {
        id: 'Naik {percent}% dari bulan lalu',
        en: '{percent}% more than last month',
    },
    dash_change_down: {
        id: 'Turun {percent}% dari bulan lalu',
        en: '{percent}% less than last month',
    },
    dash_change_none: {
        id: 'Sama dengan bulan lalu',
        en: 'Same as last month',
    },
    dash_open_services: {
        id: 'Buka daftar servis',
        en: 'Open the service list',
    },
    dash_recent_services: { id: 'Servis terbaru', en: 'Latest services' },
    dash_services_empty: { id: 'Belum ada servis.', en: 'No services yet.' },
    dash_stock_first: {
        id: '{shown} dari {total} barang dengan stok paling sedikit.',
        en: '{shown} of {total} parts, lowest stock first.',
    },
    dash_stock_fine: {
        id: 'Semua stok masih cukup.',
        en: 'All parts are well in stock.',
    },
    dash_stock_left: { id: 'Sisa {count}', en: '{count} left' },
    dash_stock_none: { id: 'Habis', en: 'Out of stock' },
    dash_open_stock: {
        id: 'Buka stok suku cadang',
        en: 'Open the parts stock',
    },

    dash_store: { id: 'Status bengkel', en: 'Workshop status' },
    store_closes_at: { id: 'Tutup pukul {time}', en: 'Closes at {time}' },
    store_opens_today: {
        id: 'Buka hari ini pukul {time}',
        en: 'Opens today at {time}',
    },
    store_opens_tomorrow: {
        id: 'Buka lagi besok pukul {time}',
        en: 'Opens again tomorrow at {time}',
    },
    store_opens_day: {
        id: 'Buka lagi hari {day} pukul {time}',
        en: 'Opens again on {day} at {time}',
    },
    store_no_hours: {
        id: 'Jam buka belum diatur.',
        en: 'The opening hours are not set.',
    },
    store_follows_hours: {
        id: 'Mengikuti jam buka biasa.',
        en: 'Follows the normal opening hours.',
    },
    store_manual: {
        id: 'Diubah manual, berlaku sampai tengah malam.',
        en: 'Changed by hand, until midnight.',
    },
    store_usual_hours: {
        id: 'Jam buka biasa hari ini: {open} sampai {close}.',
        en: 'Normal hours today: {open} to {close}.',
    },
    store_usual_closed: {
        id: 'Menurut jam buka biasa, hari ini tutup.',
        en: 'By the normal hours, today is closed.',
    },
    store_reset: { id: 'Kembali ke jam biasa', en: 'Back to normal hours' },
    store_reset_done: {
        id: 'Status bengkel mengikuti jam buka biasa lagi.',
        en: 'The workshop follows the normal opening hours again.',
    },
    dash_work: { id: 'Status servis', en: 'Service status' },
    dash_work_done: { id: 'Selesai bulan ini', en: 'Done this month' },
    dash_work_empty: {
        id: 'Belum ada servis bulan ini.',
        en: 'No services this month yet.',
    },
    dash_income_months: {
        id: 'Pendapatan 6 bulan terakhir',
        en: 'Income of the last 6 months',
    },

    // Income
    income_year: { id: 'Tahun', en: 'Year' },
    income_per_month: { id: 'Pendapatan per bulan', en: 'Income per month' },
    income_month_hint: {
        id: 'Tekan bulan untuk melihat transaksinya.',
        en: 'Press a month to see its transactions.',
    },
    income_higher: {
        id: '{percent}% lebih tinggi dari {month}',
        en: '{percent}% higher than {month}',
    },
    income_lower: {
        id: '{percent}% lebih rendah dari {month}',
        en: '{percent}% lower than {month}',
    },
    income_same: { id: 'Sama dengan {month}', en: 'Same as {month}' },
    income_search: {
        id: 'Cari pelanggan atau keterangan',
        en: 'Search by customer or description',
    },
    income_shown_total: { id: 'Total yang tampil', en: 'Total shown' },
    income_empty_filter: {
        id: 'Tidak ada transaksi yang cocok di bulan ini. Ubah kata pencarian atau pilihannya.',
        en: 'No matching transactions this month. Change the search or the filter.',
    },
    income_part_sale: { id: 'Penjualan suku cadang', en: 'Parts sale' },

    // Booking board
    bkg_desc: {
        id: 'Booking hari ini sampai 14 hari ke depan.',
        en: 'Bookings for today and the next 14 days.',
    },
    bkg_today: { id: 'Hari ini', en: 'Today' },
    bkg_previous: { id: '7 hari sebelumnya', en: 'Previous 7 days' },
    bkg_next: { id: '7 hari berikutnya', en: 'Next 7 days' },
    bkg_next_last: { id: 'Hari terakhir', en: 'Last day' },
    bkg_go_today: { id: 'Kembali ke hari ini', en: 'Back to today' },
    bkg_range_0: { id: '7 hari, mulai hari ini', en: '7 days, from today' },
    bkg_range_7: {
        id: '7 hari, mulai 1 minggu lagi',
        en: '7 days, starting 1 week from now',
    },
    bkg_range_14: {
        id: 'Hari terakhir di antrean, 2 minggu lagi',
        en: 'Last day of the queue, 2 weeks from now',
    },
    bkg_open_all: { id: 'Buka semua hari', en: 'Open all days' },
    bkg_close_all: { id: 'Tutup semua hari', en: 'Close all days' },
    bkg_search: {
        id: 'Cari nama, telepon, mobil, atau pekerjaan',
        en: 'Search by name, phone, car or job',
    },
    bkg_found: {
        id: '{count} cocok, dari hari ini sampai 14 hari ke depan',
        en: '{count} found, from today to 14 days ahead',
    },
    bkg_not_found: {
        id: 'Tidak ada booking yang cocok. Ubah kata pencarian atau pilihannya.',
        en: 'No matching bookings. Change the search or the filter.',
    },
    bkg_choose_day: { id: 'Pilih hari', en: 'Choose a day' },
    bkg_none: { id: 'Belum ada booking', en: 'No bookings' },
    bkg_count_one: { id: '{count} booking', en: '{count} booking' },
    bkg_count: { id: '{count} booking', en: '{count} bookings' },
    bkg_count_cancelled: {
        id: '{count} dibatalkan',
        en: '{count} cancelled',
    },
    bkg_phone: { id: 'Telepon', en: 'Phone' },
    bkg_notes: { id: 'Catatan', en: 'Notes' },
    bkg_status_pending: { id: 'Belum dikonfirmasi', en: 'Not confirmed yet' },
    bkg_status_confirmed: { id: 'Dikonfirmasi', en: 'Confirmed' },
    bkg_status_cancelled: { id: 'Dibatalkan', en: 'Cancelled' },
    bkg_status_completed: { id: 'Selesai', en: 'Done' },
    bkg_moved_far: {
        id: 'Booking {name} dipindah ke {date}. Papan ini hanya memuat 14 hari ke depan, jadi booking ini baru terlihat lagi nanti.',
        en: 'The booking for {name} is moved to {date}. This board only shows the next 14 days, so the booking comes back into view later.',
    },
    dash_problems: {
        id: 'Ada yang perlu diperbaiki',
        en: 'Something needs fixing',
    },
    dash_problem_drive: {
        id: 'Google Drive tidak bisa dihubungi.',
        en: 'Google Drive cannot be reached.',
    },
    dash_problem_drive_help: {
        id: 'Foto baru tidak bisa disimpan dan backup tidak berjalan. Periksa internet, lalu buka lagi halaman ini setelah satu menit. Kalau pesan ini masih muncul, kunci Google Drive (GOOGLE_DRIVE_REFRESH_TOKEN di file .env) perlu diganti.',
        en: 'New photos cannot be saved and backups do not run. Check the internet, then open this page again after a minute. If this message stays, the Google Drive key (GOOGLE_DRIVE_REFRESH_TOKEN in the .env file) needs to be replaced.',
    },
    dash_problem_no_backup: {
        id: 'Belum ada backup data bengkel.',
        en: 'There is no backup of the workshop data yet.',
    },
    dash_problem_no_backup_help: {
        id: 'Kalau komputer ini rusak, semua data hilang. Pastikan backup harian sudah dinyalakan.',
        en: 'If this computer breaks, all data is lost. Make sure that the daily backup is switched on.',
    },
    dash_problem_old_backup: {
        id: 'Backup terakhir dibuat {date}.',
        en: 'The last backup was made on {date}.',
    },
    dash_problem_old_backup_help: {
        id: 'Data setelah tanggal itu belum aman. Pastikan komputer, database, dan internet menyala pada jam backup.',
        en: 'Data after that date is not safe yet. Make sure that the computer, the database and the internet are on at backup time.',
    },
    dash_problem_backup_password: {
        id: 'Backup belum memakai kata sandi.',
        en: 'Backups have no password yet.',
    },
    dash_problem_backup_password_help: {
        id: 'Siapa pun yang bisa membuka Google Drive ini bisa membaca data pelanggan. Isi BACKUP_ARCHIVE_PASSWORD di file .env, dan simpan salinannya di tempat lain.',
        en: 'Anyone who can open this Google Drive can read the customer data. Fill in BACKUP_ARCHIVE_PASSWORD in the .env file, and keep a copy somewhere else.',
    },
    dash_stock_low: { id: 'Barang hampir habis', en: 'Parts running low' },
    dash_stock_gone: { id: '{count} sudah habis', en: '{count} out of stock' },

    // Service details and my account
    svc_line_name: { id: 'Jasa atau barang', en: 'Work or part' },
    svc_no_notes: { id: 'Tidak ada catatan', en: 'No notes' },
    svc_back_list: { id: 'Daftar servis', en: 'Service list' },
    svc_back_account: { id: 'Akun saya', en: 'My account' },
    acct_desc: {
        id: 'Data Anda, mobil, riwayat servis, dan pembelian.',
        en: 'Your details, cars, service history and purchases.',
    },
    acct_service_count: { id: 'Jumlah servis', en: 'Services' },
    acct_order: { id: 'Pesanan', en: 'Order' },
    acct_order_name: { id: 'Pesanan #{id}', en: 'Order #{id}' },
    acct_paid: { id: 'Dibayar', en: 'Paid' },
    acct_change_money: { id: 'Kembalian', en: 'Change' },

    // Gallery, website services and workshop settings
    gal_desc: {
        id: 'Foto bengkel yang tampil di website.',
        en: 'Photos of the workshop on the website.',
    },
    gal_empty: {
        id: 'Belum ada foto. Tekan "Tambah Foto" untuk mulai.',
        en: 'No photos yet. Press "Add Photo" to start.',
    },
    gal_date: { id: 'Ditambahkan {date}', en: 'Added {date}' },
    lsv_desc: {
        id: 'Layanan yang tampil di halaman depan website, sesuai urutan di bawah.',
        en: 'Services on the front page of the website, in the order below.',
    },
    lsv_add: { id: 'Tambah layanan', en: 'Add a service' },
    lsv_new: { id: 'Layanan baru', en: 'New service' },
    lsv_up: { id: 'Naik', en: 'Up' },
    lsv_down: { id: 'Turun', en: 'Down' },
    lsv_visible: { id: 'Tampil di website', en: 'Show on the website' },
    lsv_shown: { id: 'Tampil', en: 'Shown' },
    lsv_hidden: { id: 'Tidak tampil', en: 'Hidden' },
    lsv_has_error: { id: 'Perlu diperbaiki', en: 'Needs fixing' },
    lsv_icon: { id: 'Ikon', en: 'Icon' },
    lsv_icon_wind: { id: 'Angin', en: 'Wind' },
    lsv_icon_cart: { id: 'Keranjang belanja', en: 'Shopping cart' },
    lsv_icon_pen: { id: 'Pena', en: 'Pen' },
    lsv_icon_gauge: { id: 'Alat ukur', en: 'Gauge' },
    lsv_icon_shield: { id: 'Perisai', en: 'Shield' },
    lsv_icon_history: { id: 'Jam putar balik', en: 'Clock turning back' },
    lsv_icon_wrench: { id: 'Kunci pas', en: 'Wrench' },
    lsv_field_title_id: {
        id: 'Judul bahasa Indonesia',
        en: 'Title in Indonesian',
    },
    lsv_field_title_en: { id: 'Judul bahasa Inggris', en: 'Title in English' },
    lsv_field_text_id: {
        id: 'Penjelasan singkat bahasa Indonesia',
        en: 'Short text in Indonesian',
    },
    lsv_field_text_en: {
        id: 'Penjelasan singkat bahasa Inggris',
        en: 'Short text in English',
    },
    lsv_photo_hint: {
        id: 'File gambar, maksimal 5 MB.',
        en: 'An image file of up to 5 MB.',
    },
    lsv_photo_now: { id: 'Foto sekarang', en: 'Current photo' },
    lsv_photo_new: {
        id: 'Foto baru, belum disimpan',
        en: 'New photo, not saved yet',
    },
    lsv_photo_none: { id: 'Belum ada foto', en: 'No photo yet' },
    shop_desc: {
        id: 'Nama, alamat, kontak, dan jam buka yang tampil di website.',
        en: 'Name, address, contact details and opening hours on the website.',
    },
    shop_name_fixed: {
        id: 'Nama tidak bisa diubah di halaman ini.',
        en: 'The name cannot be changed on this page.',
    },
    shop_email: { id: 'Email bengkel', en: 'Workshop email' },
    shop_address: { id: 'Alamat', en: 'Address' },
    shop_maps: { id: 'Link Google Maps', en: 'Google Maps link' },
    shop_maps_hint: {
        id: 'Buka bengkel di Google Maps, tekan "Bagikan", lalu tempel link-nya di sini.',
        en: 'Open the workshop in Google Maps, press "Share" and paste the link here.',
    },
    shop_maps_open: { id: 'Buka peta', en: 'Open the map' },
    shop_contact: {
        id: 'Kontak dan media sosial',
        en: 'Contact and social media',
    },
    shop_whatsapp_hint: {
        id: 'Diawali 62, tanpa tanda +, spasi, atau strip. Contoh: 628123456789',
        en: 'Start with 62, without +, spaces or dashes. e.g. 628123456789',
    },
    shop_link_hint: {
        id: 'Alamat lengkap, diawali https://',
        en: 'The full address, starting with https://',
    },
    shop_hours: { id: 'Jam buka', en: 'Opening hours' },
    shop_hours_hint: {
        id: 'Beri centang pada hari bengkel buka.',
        en: 'Tick the days the workshop is open.',
    },
    shop_open: { id: 'Buka', en: 'Open' },
    shop_time_open: { id: 'Jam buka', en: 'Opens at' },
    shop_time_close: { id: 'Jam tutup', en: 'Closes at' },

    // Account settings
    set_desc: {
        id: 'Profil, kata sandi, dan tampilan untuk akun Anda.',
        en: 'The profile, password and look of your account.',
    },
    set_profile: { id: 'Profil', en: 'Profile' },
    set_profile_desc: {
        id: 'Nama dan cara menghubungi Anda.',
        en: 'Your name and how to reach you.',
    },
    set_security: { id: 'Keamanan', en: 'Security' },
    set_look: { id: 'Tampilan', en: 'Look' },
    set_look_desc: {
        id: 'Hanya berlaku di perangkat ini.',
        en: 'Only applies to this device.',
    },
    set_look_label: { id: 'Warna halaman', en: 'Page colours' },
    set_look_system: {
        id: 'Ikut pengaturan perangkat',
        en: 'Same as this device',
    },
    perf_mode: { id: 'Mode performa', en: 'Performance mode' },
    perf_auto: { id: 'Otomatis', en: 'Automatic' },
    perf_normal: { id: 'Normal', en: 'Normal' },
    perf_performance: { id: 'Ringan', en: 'Performance' },
    perf_hint: {
        id: 'Mode ringan mematikan animasi dan gambar 3D di perangkat ini. Semua fitur tetap sama.',
        en: 'Performance turns off animations and 3D on this device. Every feature stays the same.',
    },
    perf_auto_now: {
        id: 'Otomatis sekarang memakai mode {mode}.',
        en: 'Automatic now uses: {mode}.',
    },
    nav_look: { id: 'Tampilan dan performa', en: 'Look and performance' },
    set_password: { id: 'Ganti kata sandi', en: 'Change password' },
    set_password_show: { id: 'Tampilkan kata sandi', en: 'Show the passwords' },
    set_email_hint: {
        id: 'Kalau diganti, Anda perlu membuka tautan yang kami kirim ke alamat baru.',
        en: 'If you change it, you need to open the link that we send to the new address.',
    },

    // Login codes (2FA)
    tfa_title: { id: 'Kode login (2FA)', en: 'Login codes (2FA)' },
    tfa_on: { id: 'Aktif', en: 'On' },
    tfa_off: { id: 'Tidak aktif', en: 'Off' },
    tfa_on_desc: {
        id: 'Saat masuk, selain kata sandi Anda juga diminta kode 6 angka dari aplikasi di ponsel.',
        en: 'When you log in, you are asked for your password and a 6-digit code from the app on your phone.',
    },
    tfa_off_desc: {
        id: 'Dengan kode login, orang lain tidak bisa masuk walaupun tahu kata sandi Anda. Anda perlu aplikasi seperti Google Authenticator di ponsel.',
        en: 'With login codes, nobody else can log in, even if they know your password. You need an app such as Google Authenticator on your phone.',
    },
    tfa_enable: { id: 'Aktifkan kode login', en: 'Turn on login codes' },
    tfa_step_scan: {
        id: 'Langkah 1 dari 2: hubungkan aplikasi',
        en: 'Step 1 of 2: connect the app',
    },
    tfa_step_code: {
        id: 'Langkah 2 dari 2: isi kode',
        en: 'Step 2 of 2: enter the code',
    },
    tfa_scan: {
        id: 'Buka aplikasi seperti Google Authenticator di ponsel, lalu pindai gambar ini.',
        en: 'Open an app such as Google Authenticator on your phone and scan this picture.',
    },
    tfa_qr: { id: 'Kode QR untuk aplikasi', en: 'QR code for the app' },
    tfa_key: {
        id: 'Tidak bisa memindai? Ketik kunci ini di aplikasi:',
        en: 'Cannot scan it? Type this key in the app:',
    },
    tfa_copy_key: { id: 'Salin kunci', en: 'Copy the key' },
    tfa_copied: { id: 'Sudah disalin', en: 'Copied' },
    tfa_copy_failed: {
        id: 'Belum tersalin. Pilih teksnya, lalu salin sendiri.',
        en: 'Not copied. Select the text and copy it yourself.',
    },
    tfa_next: { id: 'Lanjut', en: 'Continue' },
    tfa_back: { id: 'Kembali ke gambar QR', en: 'Back to the QR picture' },
    tfa_code: { id: 'Kode dari aplikasi', en: 'Code from the app' },
    tfa_code_hint: {
        id: '6 angka yang sedang tampil di aplikasi.',
        en: 'The 6 digits that the app shows now.',
    },
    tfa_enabled: {
        id: 'Kode login sudah aktif. Sekarang simpan kode cadangan Anda.',
        en: 'Login codes are on. Now save your recovery codes.',
    },
    tfa_loading: { id: 'Sedang memuat...', en: 'Loading...' },
    tfa_retry: { id: 'Coba lagi', en: 'Try again' },
    tfa_err_qr: {
        id: 'Gambar QR belum bisa dimuat.',
        en: 'The QR picture could not be loaded.',
    },
    tfa_err_key: {
        id: 'Kunci untuk aplikasi belum bisa dimuat.',
        en: 'The key for the app could not be loaded.',
    },
    tfa_err_codes: {
        id: 'Kode cadangan belum bisa dimuat.',
        en: 'The recovery codes could not be loaded.',
    },
    tfa_codes: { id: 'Kode cadangan', en: 'Recovery codes' },
    tfa_codes_desc: {
        id: 'Untuk masuk kalau ponsel Anda hilang. Simpan di tempat aman, jangan di ponsel yang sama. Tiap kode hanya bisa dipakai satu kali.',
        en: 'To log in when you have lost your phone. Keep them in a safe place, not on the same phone. Each code works only once.',
    },
    tfa_codes_show: {
        id: 'Lihat kode cadangan',
        en: 'Show the recovery codes',
    },
    tfa_codes_hide: { id: 'Sembunyikan kode', en: 'Hide the codes' },
    tfa_codes_copy: { id: 'Salin semua kode', en: 'Copy all codes' },
    err_current_password: {
        id: 'Kata sandi ini salah. Ketik ulang.',
        en: 'This password is wrong. Please type it again.',
    },
    err_alpha_dash: {
        id: 'Hanya boleh huruf, angka, tanda - dan _, tanpa spasi.',
        en: 'Use only letters, numbers, - and _, without spaces.',
    },
    err_tfa_code: {
        id: 'Kode ini salah atau sudah lewat waktunya. Isi kode yang sekarang tampil di aplikasi.',
        en: 'This code is wrong or too old. Enter the code that the app shows now.',
    },
};

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
    undefined,
);

const DEFAULT_LANGUAGE: Language = 'id';
const listeners = new Set<() => void>();
let currentLanguage: Language | null = null; // null until read from localStorage

const subscribe = (callback: () => void) => {
    listeners.add(callback);

    return () => listeners.delete(callback);
};

const getLanguage = (): Language => {
    if (currentLanguage === null) {
        currentLanguage = DEFAULT_LANGUAGE;

        try {
            const saved = window.localStorage.getItem('language');

            if (saved === 'id' || saved === 'en') {
                currentLanguage = saved;
            }
        } catch {
            // The browser blocks storage: use the default.
        }
    }

    return currentLanguage;
};

const setLanguage = (language: Language): void => {
    currentLanguage = language;
    listeners.forEach((listener) => listener());

    try {
        window.localStorage.setItem('language', language);
    } catch {
        // The browser blocks storage: the choice lasts until the page is reloaded.
    }
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    // The server always renders the default language, and hydration starts from it too.
    const language = useSyncExternalStore(
        subscribe,
        getLanguage,
        () => DEFAULT_LANGUAGE,
    );

    const t = (key: string, fallback?: string) => {
        return translations[key]?.[language] || fallback || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }

    return context;
}
