<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pelanggan;
use App\Models\PenjualanSparepart;
use App\Models\Service;
use App\Models\Sparepart;
use App\Models\StoreSetting;
use App\Support\SystemCheck;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response|RedirectResponse
    {
        if (auth()->user() && auth()->user()->role === 'customer') {
            return redirect()->route('admin.my-account');
        }

        $now = now();

        // Month boundaries as ranges so the date columns can use indexes
        // (whereYear/whereMonth wrap the column in a function).
        $monthStart = $now->copy()->startOfMonth()->toDateString();
        $monthEnd = $now->copy()->endOfMonth()->toDateString();
        $prevMonthStart = $now->copy()->subMonthNoOverflow()->startOfMonth()->toDateString();
        $prevMonthEnd = $now->copy()->subMonthNoOverflow()->endOfMonth()->toDateString();

        // ── Monthly Revenue (service + sparepart sales) ──────────────────
        $serviceRevenue = Service::whereBetween('tanggal_service', [$monthStart, $monthEnd])
            ->where('bayar_service', '>', 0)
            ->sum('bayar_service');

        $spareRevenue = PenjualanSparepart::whereBetween('tanggal_penjualan', [$monthStart, $monthEnd])
            ->where('bayar', '>', 0)
            ->sum('bayar');

        $monthlyRevenue = $serviceRevenue + $spareRevenue;

        // Previous month for delta
        $prevServiceRevenue = Service::whereBetween('tanggal_service', [$prevMonthStart, $prevMonthEnd])
            ->sum('bayar_service');

        $prevSpareRevenue = PenjualanSparepart::whereBetween('tanggal_penjualan', [$prevMonthStart, $prevMonthEnd])
            ->sum('bayar');

        $prevMonthRevenue = $prevServiceRevenue + $prevSpareRevenue;

        $revenueDelta = $prevMonthRevenue > 0
            ? round((($monthlyRevenue - $prevMonthRevenue) / $prevMonthRevenue) * 100, 1)
            : null;

        // ── Total Services ───────────────────────────────────────────────
        $totalServices = Service::count();
        $urgentServices = Service::where('status_service', 'antri')->count();

        // ── Low Stock Parts ───────────────────────────────────────────────
        $lowStockParts = Sparepart::where('stock_sparepart', '<', 5)->count();
        $outOfStockParts = Sparepart::where('stock_sparepart', 0)->count();

        // ── New Customers (this month) ────────────────────────────────────
        $newCustomers = Pelanggan::whereBetween('created_at', [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()])
            ->count();

        $prevNewCustomers = Pelanggan::whereBetween('created_at', [$now->copy()->subMonthNoOverflow()->startOfMonth(), $now->copy()->subMonthNoOverflow()->endOfMonth()])
            ->count();

        $customerDelta = $prevNewCustomers > 0
            ? round((($newCustomers - $prevNewCustomers) / $prevNewCustomers) * 100, 1)
            : null;

        // ── Recent Services (last 6) ──────────────────────────────────────
        $recentServices = Service::with(['mobil.pelanggan', 'mekanik'])
            ->orderByDesc('tanggal_service')
            ->limit(6)
            ->get()
            ->map(fn ($s) => [
                'id' => $s->id,
                'customer' => optional(optional($s->mobil)->pelanggan)->nama_pelanggan ?? '-',
                'car' => optional($s->mobil)->nama_mobil ?? '-',
                'type' => $s->tipe_service,
                'status' => $s->status_service,
                'date' => $s->tanggal_service,
            ]);

        // ── Low-stock items list ──────────────────────────────────────────
        $stockAlerts = Sparepart::where('stock_sparepart', '<', 5)
            ->orderBy('stock_sparepart')
            ->limit(5)
            ->get()
            ->map(fn ($sp) => [
                'name' => $sp->nama_sparepart,
                'stock' => $sp->stock_sparepart,
            ]);

        $storeSetting = StoreSetting::first();
        $isStoreOpen = $storeSetting ? $storeSetting->isOpenNow() : false;

        return Inertia::render('dashboard', [
            'monthlyRevenue' => (float) $monthlyRevenue,
            'revenueDelta' => $revenueDelta,
            'totalServices' => $totalServices,
            'urgentServices' => $urgentServices,
            'lowStockParts' => $lowStockParts,
            'outOfStockParts' => $outOfStockParts,
            'newCustomers' => $newCustomers,
            'customerDelta' => $customerDelta,
            'recentServices' => $recentServices,
            'stockAlerts' => $stockAlerts,
            'isStoreOpen' => $isStoreOpen,
            // Loads after the page, because asking Google Drive takes a moment.
            ...(auth()->user()->role === 'admin' ? ['problems' => Inertia::defer(fn () => SystemCheck::problems())] : []),
        ]);
    }
}
