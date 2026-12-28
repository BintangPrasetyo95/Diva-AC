/**
 * Shared shapes for the admin dashboard pages and their modals.
 *
 * Pages load these records with different `with()` relations, so everything
 * beyond the identifying fields is optional.
 */

export interface Customer {
    id: number;
    nama_pelanggan: string;
    username?: string | null;
    no_telp?: string;
    email?: string;
    jenis_kelamin?: 'L' | 'P';
    alamat?: string;
    tanggal_daftar?: string;
    mobils?: Mobil[];
    created_at?: string;
}

export interface Mobil {
    id: number;
    id_pelanggan?: number;
    merk: string;
    model?: string | null;
    tahun?: number | null;
    no_polisi: string;
    warna?: string | null;
    keterangan?: string | null;
    pelanggan?: Customer;
}

export interface Mekanik {
    id: number;
    nama_mekanik: string;
}

export interface User {
    id: number;
    name: string;
    /** Appended by App\Models\User::getNamaPelangganAttribute(). */
    nama_pelanggan?: string;
    email: string;
    no_telp?: string | null;
}

export interface Sparepart {
    id: number;
    nama_sparepart: string;
    tipe_sparepart?: string;
    harga_sparepart: string | number;
    stock_sparepart: number;
    image?: string | null;
    image_url?: string | null;
    is_public?: boolean;
    keterangan?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface ServiceJasa {
    id?: number;
    nama_jasa: string;
    /** Unit price; the line total is harga_jasa * jumlah. */
    harga_jasa: string | number;
    jumlah?: number;
}

export interface ServiceSparepart extends Sparepart {
    pivot?: {
        jumlah: number;
        harga_satuan: string | number;
    };
}

export interface Service {
    id: number;
    id_mobil: number;
    id_mekanik: number;
    tanggal_service: string;
    tipe_service: string;
    harga_service: string | number;
    bayar_service?: string | number;
    total_service?: string | number;
    status_service: 'antri' | 'proses' | 'selesai' | 'batal';
    catatan: string | null;
    mobil?: Mobil;
    mekanik?: Mekanik;
    spareparts?: ServiceSparepart[];
    jasas?: ServiceJasa[];
}
