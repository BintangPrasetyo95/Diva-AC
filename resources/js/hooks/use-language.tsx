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
    acct_plate: { id: 'No. Polisi', en: 'License Plate' },
    acct_times_service: { id: 'x servis', en: 'x service' },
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
    placeholder_username: { id: 'budisantoso', en: 'johndoe' },
    placeholder_map: {
        id: 'https://goo.gl/maps/...',
        en: 'https://goo.gl/maps/...',
    },
    placeholder_phone: { id: '08123456789', en: '628123456789' },
    placeholder_password: { id: 'Kata Sandi', en: 'Password' },
    placeholder_confirm_password: {
        id: 'Konfirmasi kata sandi',
        en: 'Confirm password',
    },
    placeholder_recovery_code: {
        id: 'Masukkan kode pemulihan',
        en: 'Enter recovery code',
    },
    placeholder_full_name: { id: 'Nama lengkap', en: 'Full name' },
    placeholder_current_password: {
        id: 'Kata sandi saat ini',
        en: 'Current password',
    },
    placeholder_new_password: { id: 'Kata sandi baru', en: 'New password' },
    label_password: { id: 'Kata Sandi', en: 'Password' },
    label_email: { id: 'Alamat Email', en: 'Email address' },
    label_confirm_password: {
        id: 'Konfirmasi kata sandi',
        en: 'Confirm password',
    },
    label_name: { id: 'Nama', en: 'Name' },
    label_current_password: {
        id: 'Kata sandi saat ini',
        en: 'Current password',
    },
    label_new_password: { id: 'Kata sandi baru', en: 'New password' },
    label_preview: { id: 'Pratinjau', en: 'Preview' },
    label_instagram: { id: 'Instagram', en: 'Instagram' },
    label_facebook: { id: 'Facebook', en: 'Facebook' },
    label_tiktok: { id: 'TikTok', en: 'TikTok' },
    btn_email_reset_link: {
        id: 'Kirim tautan reset kata sandi',
        en: 'Email password reset link',
    },
    text_or_return_to: { id: 'Atau, kembali ke', en: 'Or, return to' },
    dash_booking_desc: {
        id: 'Monitor antrean booking dan atur jadwal pelanggan secara visual.',
        en: 'Monitor booking queue and manage customer schedules visually.',
    },
    dash_create_booking_desc: {
        id: 'Isi formulir di bawah untuk menambahkan pesanan booking ke antrean.',
        en: 'Fill out the form below to add a booking order to the queue.',
    },
    dash_cancel_booking: { id: 'Batalkan Booking?', en: 'Cancel Booking?' },
    dash_cancel_booking_desc: {
        id: 'Apakah Anda yakin ingin membatalkan booking ini? Tindakan ini tidak dapat dibatalkan.',
        en: 'Are you sure you want to cancel this booking? This action cannot be undone.',
    },
    dash_no_bookings: { id: 'Tidak Ada Booking', en: 'No Bookings' },
    dash_my_account: { id: 'Akun Saya', en: 'My Account' },
    msg_sparepart_updated: {
        id: 'Suku cadang berhasil diperbarui',
        en: 'Sparepart updated successfully',
    },
    msg_sparepart_update_failed: {
        id: 'Gagal memperbarui suku cadang',
        en: 'Failed to update sparepart',
    },
    msg_sparepart_added: {
        id: 'Suku cadang berhasil ditambahkan',
        en: 'Sparepart added successfully',
    },
    msg_sparepart_add_failed: {
        id: 'Gagal menambahkan suku cadang',
        en: 'Failed to add sparepart',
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
    dash_user_management: {
        id: 'Manajemen Pengguna',
        en: 'User Management',
    },
    dash_general_info: {
        id: 'Info Umum',
        en: 'General Info',
    },
    dash_operational_hours: {
        id: 'Jam Operasional',
        en: 'Operational Hours',
    },
    dash_contact_social: {
        id: 'Kontak & Sosial',
        en: 'Contact & Social',
    },
    dash_workshop_name: {
        id: 'Nama Bengkel',
        en: 'Workshop Name',
    },
    dash_workshop_email: {
        id: 'Email Bisnis',
        en: 'Business Email',
    },
    dash_workshop_address: {
        id: 'Alamat Fisik',
        en: 'Physical Address',
    },
    dash_maps_link: {
        id: 'Lokasi Maps (URL)',
        en: 'Maps Location (URL)',
    },
    dash_whatsapp: {
        id: 'Nomor WhatsApp',
        en: 'WhatsApp Number',
    },
    dash_save_changes: {
        id: 'Simpan Semua Perubahan',
        en: 'Save All Changes',
    },
    dash_saved: {
        id: 'Pengaturan Tersimpan',
        en: 'Settings Saved',
    },
    dash_user_details: { id: 'Detail Pengguna', en: 'User Details' },
    dash_add_user: { id: 'Tambah Pengguna Baru', en: 'Add New User' },
    dash_edit_user: { id: 'Edit Pengguna', en: 'Edit User' },
    dash_system_role: { id: 'Role Sistem', en: 'System Role' },
    dash_full_name: { id: 'Nama Lengkap', en: 'Full Name' },
    dash_password: { id: 'Kata Sandi', en: 'Password' },
    dash_confirm_password: {
        id: 'Konfirmasi Kata Sandi',
        en: 'Confirm Password',
    },
    dash_cancel: { id: 'Batal', en: 'Cancel' },
    dash_update_user: { id: 'Update Pengguna', en: 'Update User' },
    dash_create_user: { id: 'Buat Pengguna', en: 'Create User' },
    dash_gallery_manager: { id: 'Manajer Galeri', en: 'Gallery Manager' },
    dash_no_images: { id: 'Tidak ada gambar ditemukan', en: 'No images found' },
    dash_confirm_delete: {
        id: 'Apakah Anda yakin ingin menghapus ini?',
        en: 'Are you sure you want to delete this?',
    },
    dash_income: { id: 'Pendapatan', en: 'Income' },
    dash_sparepart_sell: { id: 'Penjualan Suku Cadang', en: 'Sparepart Sell' },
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
    dash_overview: {
        id: 'Ringkasan',
        en: 'Overview',
    },
    dash_welcome: {
        id: 'Selamat datang kembali, berikut perkembangan hari ini.',
        en: "Welcome back, here's what's happening today.",
    },
    dash_search: {
        id: 'Cari...',
        en: 'Search...',
    },
    dash_new_service: {
        id: 'Servis Baru',
        en: 'New Service',
    },
    dash_stat_revenue: {
        id: 'Pendapatan Bulanan',
        en: 'Monthly Revenue',
    },
    dash_stat_active: {
        id: 'Servis Aktif',
        en: 'Active Services',
    },
    dash_stat_total_services: {
        id: 'Total Servis',
        en: 'Total Services',
    },
    dash_stat_stock: {
        id: 'Spare part',
        en: 'Spare Parts',
    },
    dash_stat_customers: {
        id: 'Pelanggan',
        en: 'Customers',
    },
    dash_active_orders: {
        id: 'Daftar Service Aktif',
        en: 'Active Work Orders',
    },
    dash_view_all: {
        id: 'Lihat Semua',
        en: 'View All',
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
    dash_status_in_progress: {
        id: 'Proses',
        en: 'In Progress',
    },
    dash_status_pending: {
        id: 'Menunggu',
        en: 'Pending',
    },
    dash_status_completed: {
        id: 'Selesai',
        en: 'Completed',
    },
    dash_stock_alerts: {
        id: 'Peringatan Stok',
        en: 'Stock Alerts',
    },
    dash_order: {
        id: 'Pesan',
        en: 'Order',
    },
    dash_manage_inventory: {
        id: 'Kelola Inventaris',
        en: 'Manage Inventory',
    },
    dash_store_open: {
        id: 'BUKA',
        en: 'OPEN',
    },
    dash_store_closed: {
        id: 'TUTUP',
        en: 'CLOSED',
    },
    dash_pos: {
        id: 'Kasir (POS)',
        en: 'Point of Sale (POS)',
    },
    dash_system: {
        id: 'Sistem',
        en: 'System',
    },
    dash_website_content: {
        id: 'Manajemen Website',
        en: 'Website Content',
    },
    dash_gallery: {
        id: 'Galeri',
        en: 'Gallery',
    },
    dash_gallery_desc: {
        id: 'Kelola foto showcase bengkel Anda.',
        en: 'Manage your workshop showcase photos.',
    },
    dash_add_new: {
        id: 'Tambah Baru',
        en: 'Add New',
    },
    dash_display_icon: {
        id: 'Ikon Tampilan',
        en: 'Display Icon',
    },
    dash_sort_order: {
        id: 'Urutan',
        en: 'Sort Order',
    },
    dash_visible_on_landing: {
        id: 'Tampilkan di Beranda',
        en: 'Visible on Landing',
    },
    dash_upload_photo: {
        id: 'Unggah Foto Baru',
        en: 'Upload New Photo',
    },
    dash_edit_info: {
        id: 'Edit Info',
        en: 'Edit Info',
    },
    dash_add_info: {
        id: 'Tambah Info',
        en: 'Add Info',
    },
    dash_delete_info: {
        id: 'Hapus Info',
        en: 'Delete Info',
    },
    dash_general_config: {
        id: 'Konfigurasi Umum',
        en: 'General Configuration',
    },
    dash_multilingual_content: {
        id: 'Konten Multibahasa',
        en: 'Multilingual Content',
    },
    dash_visual_assets: {
        id: 'Aset Visual',
        en: 'Visual Assets',
    },
    dash_service_image: {
        id: 'Gambar Layanan',
        en: 'Service Image',
    },
    dash_card_summary_id: {
        id: 'Ringkasan Kartu (ID)',
        en: 'Card Summary (ID)',
    },
    dash_card_summary_en: {
        id: 'Ringkasan Kartu (EN)',
        en: 'Card Summary (EN)',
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
    dash_saved_success: {
        id: 'Berhasil disimpan',
        en: 'All Changes Saved',
    },
    dash_settings: {
        id: 'Pengaturan',
        en: 'Settings',
    },
    dash_services_settings: {
        id: 'Pengaturan Layanan',
        en: 'Service Settings',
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
    dash_services_desc: {
        id: 'Kelola antrian service dan riwayat pelanggan.',
        en: 'Manage service queue and customer history.',
    },
    dash_col_id: {
        id: 'ID',
        en: 'ID',
    },
    dash_col_mechanic: {
        id: 'Mekanik',
        en: 'Mechanic',
    },
    dash_col_total: {
        id: 'Total',
        en: 'Total',
    },
    dash_edit_order: {
        id: 'Edit Pesanan',
        en: 'Edit Order',
    },
    dash_service_queue: {
        id: 'Antrian Layanan',
        en: 'Service Queue',
    },
    dash_service_process: {
        id: 'Sedang Proses',
        en: 'Processing',
    },
    dash_service_done: {
        id: 'Selesai',
        en: 'Completed',
    },
    dash_service_cancel: {
        id: 'Dibatalkan',
        en: 'Cancelled',
    },
    dash_sort: {
        id: 'Urutkan',
        en: 'Sort',
    },
    dash_col_category: {
        id: 'Kategori',
        en: 'Category',
    },
    dash_edit_details: {
        id: 'Edit Detail',
        en: 'Edit Details',
    },
    dash_update_stock: {
        id: 'Update Stok',
        en: 'Update Stock',
    },
    dash_delete_item: {
        id: 'Hapus Barang',
        en: 'Delete Item',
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
    dash_public_visibility: {
        id: 'Visibilitas Publik',
        en: 'Public Visibility',
    },
    dash_show_in_public: {
        id: 'Tampilkan di Publik',
        en: 'Show in Public',
    },
    dash_hide_from_public: {
        id: 'Sembunyikan dari Publik',
        en: 'Hide from Public',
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
    dash_confirm_q: {
        id: 'Yakin?',
        en: 'Are you sure?',
    },
    dash_yes: {
        id: 'Ya',
        en: 'Yes',
    },
    dash_no: {
        id: 'Tidak',
        en: 'No',
    },
    dash_service_details: {
        id: 'Detail Layanan',
        en: 'Service Details',
    },
    dash_customer_info: {
        id: 'Informasi Pelanggan',
        en: 'Customer Information',
    },
    dash_vehicle_info: {
        id: 'Informasi Kendaraan',
        en: 'Vehicle Information',
    },
    dash_service_info: {
        id: 'Informasi Layanan',
        en: 'Service Information',
    },
    dash_items_summary: {
        id: 'Ringkasan Barang',
        en: 'Items Summary',
    },
    dash_subtotal: {
        id: 'Subtotal',
        en: 'Subtotal',
    },
    dash_tax: {
        id: 'Pajak',
        en: 'Tax',
    },
    dash_grand_total: {
        id: 'Total Keseluruhan',
        en: 'Grand Total',
    },
    dash_print_invoice: {
        id: 'Cetak Invoice',
        en: 'Print Invoice',
    },
    dash_complete_service: {
        id: 'Selesaikan Layanan',
        en: 'Complete Service',
    },
    dash_back_to_services: {
        id: 'Kembali ke Layanan',
        en: 'Back to Services',
    },
    dash_col_qty: {
        id: 'Jumlah',
        en: 'Qty',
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
    err_line_limits: {
        id: 'Periksa setiap baris: nama terisi, jumlah 1 sampai 1000, maksimal 50 baris, dan harga atau total tidak terlalu besar.',
        en: 'Check every line: a name, a quantity from 1 to 1000, at most 50 lines, and no price or total that is too large.',
    },
    booking_err_reschedule: {
        id: 'Booking tidak dapat dipindahkan ke tanggal yang sudah lewat.',
        en: 'A booking cannot be moved to a past date.',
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
    sell_edit_title: { id: 'Edit Info Pelanggan', en: 'Edit Customer Info' },
    sell_edit_desc: {
        id: 'Perbarui detail pengiriman untuk pesanan ini.',
        en: 'Update the delivery details for this order.',
    },
    sell_name_label: { id: 'Nama', en: 'Name' },
    sell_save_changes: { id: 'Simpan Perubahan', en: 'Save Changes' },
    err_part_two_prices: {
        id: 'Sparepart yang sama tercantum dua kali dengan harga berbeda. Gunakan satu baris per sparepart.',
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
    income_monthly_chart: {
        id: 'Grafik Bulanan',
        en: 'Monthly Chart',
    },
    income_chart_click_hint: {
        id: 'Klik bulan untuk melihat detailnya',
        en: 'Click month to see details',
    },
    income_transactions_title: {
        id: 'Transaksi',
        en: 'Transactions',
    },
    income_transactions_suffix: {
        id: 'transaksi',
        en: 'transactions',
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
    month_1: { id: 'Jan', en: 'Jan' },
    month_2: { id: 'Feb', en: 'Feb' },
    month_3: { id: 'Mar', en: 'Mar' },
    month_4: { id: 'Apr', en: 'Apr' },
    month_5: { id: 'Mei', en: 'May' },
    month_6: { id: 'Jun', en: 'Jun' },
    month_7: { id: 'Jul', en: 'Jul' },
    month_8: { id: 'Agt', en: 'Aug' },
    month_9: { id: 'Sep', en: 'Sep' },
    month_10: { id: 'Okt', en: 'Oct' },
    month_11: { id: 'Nov', en: 'Nov' },
    month_12: { id: 'Des', en: 'Dec' },
    dash_create_booking: {
        id: 'Buat Booking Baru',
        en: 'Create New Booking',
    },
    booking_form_customer_name: {
        id: 'Nama Pelanggan',
        en: 'Customer Name',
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
    booking_form_notes: {
        id: 'Catatan (Opsional)',
        en: 'Notes (Optional)',
    },
    booking_form_submit: {
        id: 'Buat Booking',
        en: 'Create Booking',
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
    Inventory: { id: 'Inventaris', en: 'Inventory' },
    'Akun Saya': { id: 'Akun Saya', en: 'My Account' },
    Services: { id: 'Layanan', en: 'Services' },
    'Workshop Identity': { id: 'Identitas Bengkel', en: 'Workshop Identity' },
    'My Account': { id: 'Akun Saya', en: 'My Account' },
    Details: { id: 'Detail', en: 'Details' },
    'Sparepart Orders': { id: 'Pesanan Sparepart', en: 'Sparepart Orders' },

    // Service Form Modal Translations
    msg_service_req: {
        id: 'Tipe Service wajib diisi (Minimal 1 Jasa)',
        en: 'Service Type is required (Min. 1 Service)',
    },
    dash_service_updated: {
        id: 'Service updated successfully',
        en: 'Service updated successfully',
    },
    dash_service_created: {
        id: 'Service created successfully',
        en: 'Service created successfully',
    },
    dash_select_car: { id: 'Pilih Mobil', en: 'Select Car' },
    dash_new_car: { id: 'Mobil Baru', en: 'New Car' },
    dash_customer: { id: 'Pelanggan', en: 'Customer' },
    dash_phone_optional: {
        id: 'No. Telepon (Opsional)',
        en: 'Phone No. (Optional)',
    },
    dash_car_type: { id: 'Tipe Mobil', en: 'Car Type' },
    dash_color_optional: { id: 'Warna (Opsional)', en: 'Color (Optional)' },
    dash_car: { id: 'Mobil', en: 'Car' },
    dash_mechanic: { id: 'Mekanik', en: 'Mechanic' },
    dash_select_mechanic: { id: 'Pilih Mekanik', en: 'Select Mechanic' },
    dash_service_date: { id: 'Tanggal Service', en: 'Service Date' },
    dash_status: { id: 'Status', en: 'Status' },
    dash_additional_notes: { id: 'Catatan Tambahan', en: 'Additional Notes' },
    dash_optional: { id: 'Opsional', en: 'Optional' },
    dash_invoice_items: {
        id: 'Invoice & Item Service',
        en: 'Invoice & Service Items',
    },
    dash_jasa: { id: 'Jasa', en: 'Service' },
    dash_sparepart: { id: 'Sparepart', en: 'Sparepart' },
    dash_item: { id: 'Item', en: 'Item' },
    dash_unit_price: { id: 'Harga Satuan', en: 'Unit Price' },
    dash_total: { id: 'Total', en: 'Total' },
    dash_jasa_name: { id: 'Nama Jasa...', en: 'Service Name...' },
    dash_choose_sparepart: {
        id: '- Pilih Sparepart -',
        en: '- Choose Sparepart -',
    },
    dash_part: { id: 'Part', en: 'Part' },
    dash_qty: { id: 'Qty:', en: 'Qty:' },
    dash_no_items: {
        id: 'Belum ada item yang ditambahkan.',
        en: 'No items added yet.',
    },
    dash_click: { id: 'Klik', en: 'Click' },
    dash_add_jasa: { id: '+ Jasa', en: '+ Service' },
    dash_or: { id: 'atau', en: 'or' },
    dash_add_sparepart: { id: '+ Sparepart', en: '+ Sparepart' },
    dash_to_start: { id: 'untuk memulai.', en: 'to start.' },

    // Pagination
    dash_showing: { id: 'Menampilkan', en: 'Showing' },
    dash_of: { id: 'dari', en: 'of' },
    dash_prev: { id: 'Sebelumnya', en: 'Previous' },
    dash_next: { id: 'Berikutnya', en: 'Next' },

    // Inventory Form Modal Translations
    dash_edit_item: { id: 'Edit Item', en: 'Edit Item' },
    dash_add_new_item: { id: 'Tambah Item Baru', en: 'Add New Item' },
    dash_col_item_name: { id: 'Nama Item', en: 'Item Name' },
    dash_part_type: { id: 'Kategori / Tipe', en: 'Category / Type' },
    dash_col_price: { id: 'Harga', en: 'Price' },
    dash_col_stock_status: { id: 'Stok', en: 'Stock' },
    dash_notes: { id: 'Catatan', en: 'Notes' },
    dash_form_item_image: {
        id: 'Gambar Item (Opsional)',
        en: 'Item Image (Optional)',
    },
    dash_click_to_change: { id: 'Klik untuk mengubah', en: 'Click to change' },
    dash_click_to_upload: {
        id: 'Klik untuk mengunggah gambar',
        en: 'Click to upload image',
    },
    dash_make_public: { id: 'Jadikan Publik', en: 'Make Public' },
    dash_make_public_desc: {
        id: 'Izinkan pelanggan untuk melihat item ini di katalog publik.',
        en: 'Allow customers to view this item on the public catalog.',
    },

    // Car Form Modals Translations
    dash_create_new_car: { id: 'Tambah Mobil Baru', en: 'Create New Car' },
    dash_create_new_car_sub: {
        id: 'Tambahkan mobil baru ke database. Anda dapat menghubungkannya dengan pelanggan lama atau membuat pelanggan baru.',
        en: 'Add a new car to the database. You can assign it to an existing customer or create a new one.',
    },
    dash_existing_customer: { id: 'Pelanggan Lama', en: 'Existing Customer' },
    dash_new_customer: { id: 'Pelanggan Baru', en: 'New Customer' },
    dash_select_customer: { id: 'Pilih Pelanggan', en: 'Select Customer' },
    dash_select_existing_customer: {
        id: 'Pilih pelanggan yang sudah ada',
        en: 'Select an existing customer',
    },
    dash_customer_name: { id: 'Nama Pelanggan', en: 'Customer Name' },
    dash_phone_number: { id: 'Nomor Telepon', en: 'Phone Number' },
    dash_email: { id: 'Email', en: 'Email' },
    dash_gender: { id: 'Jenis Kelamin', en: 'Gender' },
    dash_male: { id: 'Laki-laki (Male)', en: 'Male (Laki-laki)' },
    dash_female: { id: 'Perempuan (Female)', en: 'Female (Perempuan)' },
    dash_address: { id: 'Alamat', en: 'Address' },
    dash_car_details: { id: 'Detail Mobil', en: 'Car Details' },
    dash_brand: { id: 'Merk', en: 'Brand (Merk)' },
    dash_model: { id: 'Model', en: 'Model' },
    dash_license_plate: { id: 'No Polisi', en: 'License Plate (No Polisi)' },
    dash_year: { id: 'Tahun', en: 'Year (Tahun)' },
    dash_color: { id: 'Warna', en: 'Color (Warna)' },
    dash_saving: { id: 'Menyimpan...', en: 'Saving...' },
    dash_save_car: { id: 'Simpan Mobil', en: 'Save Car' },
    dash_add_car: { id: 'Tambah Mobil', en: 'Add Car' },
    dash_edit_car: { id: 'Edit Mobil', en: 'Edit Car' },
    dash_edit_car_sub: {
        id: 'Perbarui detail mobil atau ubah pemiliknya.',
        en: 'Update car details or change the owner.',
    },
    dash_update_car: { id: 'Perbarui Mobil', en: 'Update Car' },
    dash_select_owner: { id: 'Pilih Pemilik', en: 'Select Owner' },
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
    dash_image_requirements: {
        id: 'PNG, JPG maksimal 5MB',
        en: 'PNG, JPG up to 5MB',
    },
    dash_err_image_file: {
        id: 'Gambar harus berupa file PNG, JPG, GIF, atau WebP, maksimal 5MB',
        en: 'The image must be a PNG, JPG, GIF or WebP file of up to 5MB',
    },
    dash_no_image_selected: {
        id: 'Tidak ada gambar dipilih',
        en: 'No image selected',
    },
    dash_upload_new_image: { id: 'Unggah Gambar Baru', en: 'Upload New Image' },
    dash_current_preview: { id: 'Pratinjau Saat Ini', en: 'Current Preview' },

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
        id: 'Angka saja, tanpa titik. Contoh: 125000',
        en: 'Numbers only, no dots. e.g. 125000',
    },
    inv_price_read: { id: 'Terbaca: {price}', en: 'Read as: {price}' },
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
    // Admin lists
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
        id: 'Cari nama atau nomor polisi',
        en: 'Search by name or license plate',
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
    svc_delete_desc: {
        id: 'Servis ini hilang dari daftar, dari riwayat mobil, dan dari pendapatan, dan tidak bisa dikembalikan dari halaman ini. Kalau servisnya hanya batal, tekan "Ubah" dan ganti statusnya.',
        en: 'This service disappears from the list, the car\'s history and the income, and cannot be brought back from this page. If it was only cancelled, press "Edit" and change the status.',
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
    cus_delete_desc: {
        id: 'Data pelanggan ini hilang dari daftar dan orangnya tidak bisa masuk ke akunnya lagi. Data ini tidak bisa dikembalikan dari halaman ini.',
        en: 'This customer disappears from the list and can no longer log in. This cannot be undone from this page.',
    },
    cus_delete_cars_desc: {
        id: 'Data pelanggan ini dan {count} mobilnya hilang dari daftar, dan orangnya tidak bisa masuk ke akunnya lagi. Servis lama tetap ada, tetapi tanpa nama pelanggan dan mobil. Data ini tidak bisa dikembalikan dari halaman ini.',
        en: 'This customer and their cars ({count}) disappear from the lists, and the person can no longer log in. Old services stay, but without the customer and car. This cannot be undone from this page.',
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
    usr_delete_desc: {
        id: 'Orang ini tidak bisa masuk lagi, dan akunnya tidak bisa dikembalikan dari halaman ini.',
        en: 'This person can no longer log in, and the account cannot be brought back from this page.',
    },
    usr_delete_mechanic_desc: {
        id: 'Orang ini tidak bisa masuk lagi, dan namanya tidak tampil lagi pada servis yang pernah dikerjakan. Akunnya tidak bisa dikembalikan dari halaman ini.',
        en: 'This person can no longer log in, and their name no longer shows on the services they worked on. The account cannot be brought back from this page.',
    },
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
