<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pelanggan;
use App\Models\Service;
use App\Models\Sparepart;
use App\Models\StoreSetting;
use App\Support\Income;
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

        $isAdmin = auth()->user()->role === 'admin';

        // ── Total Services ───────────────────────────────────────────────
        $totalServices = Service::count();

        // Waiting and running work of any date; finished work of this month only,
        // because years of finished services would hide the rest.
        $countOf = fn (string $status) => Service::where('status_service', $status);
        $serviceCounts = [
            'antri' => $countOf('antri')->count(),
            'proses' => $countOf('proses')->count(),
            'selesai' => $countOf('selesai')
                ->whereBetween('tanggal_service', [$now->copy()->startOfMonth()->toDateString(), $now->copy()->endOfMonth()->toDateString()])
                ->count(),
        ];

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

        return Inertia::render('dashboard', [
            'totalServices' => $totalServices,
            'serviceCounts' => $serviceCounts,
            'lowStockParts' => $lowStockParts,
            'outOfStockParts' => $outOfStockParts,
            'newCustomers' => $newCustomers,
            'customerDelta' => $customerDelta,
            'recentServices' => $recentServices,
            'stockAlerts' => $stockAlerts,
            ...($isAdmin ? $this->forAdmins() : []),
        ]);
    }

    /** What mechanics do not get to see. */
    private function forAdmins(): array
    {
        $incomeMonths = Income::byMonth(now()->startOfMonth()->subMonths(5), 6);
        $revenue = $incomeMonths[5]['total'];
        $previous = $incomeMonths[4]['total'];

        return [
            'monthlyRevenue' => $revenue,
            'revenueDelta' => $previous > 0 ? round((($revenue - $previous) / $previous) * 100, 1) : null,
            'incomeMonths' => $incomeMonths,
            'storeStatus' => (StoreSetting::first() ?? new StoreSetting)->status(),
            // Loads after the page, because asking Google Drive takes a moment.
            'problems' => Inertia::defer(fn () => SystemCheck::problems()),
        ];
    }
}
