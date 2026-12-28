<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PenjualanSparepart;
use App\Models\Service;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IncomeController extends Controller
{
    public function index(Request $request): Response
    {
        $year = $request->integer('year', now()->year);
        $month = $request->integer('month', now()->month);

        // Date ranges (not whereYear/whereMonth) so the date columns stay index-friendly.
        $monthStart = Carbon::create($year, $month, 1)->startOfMonth()->toDateString();
        $monthEnd = Carbon::create($year, $month, 1)->endOfMonth()->toDateString();
        $yearStart = Carbon::create($year, 1, 1)->toDateString();
        $yearEnd = Carbon::create($year, 12, 31)->toDateString();

        // ── Service income (bayar_service) ──────────────────────────────
        $serviceRows = Service::with(['mobil.pelanggan'])
            ->whereBetween('tanggal_service', [$monthStart, $monthEnd])
            ->whereNotNull('bayar_service')
            ->where('bayar_service', '>', 0)
            ->orderByDesc('tanggal_service')
            ->get()
            ->toBase() // an empty Eloquent collection cannot merge() the sale arrays below
            ->map(fn ($s) => [
                'id' => $s->id,
                'date' => $s->tanggal_service,
                'label' => $s->tipe_service,
                'customer' => optional(optional($s->mobil)->pelanggan)->name ?? '-',
                'amount' => (float) $s->bayar_service,
                'type' => 'service',
            ]);

        // ── Sparepart sales income (bayar) ───────────────────────────────
        $spareRows = PenjualanSparepart::with('user')
            ->whereBetween('tanggal_penjualan', [$monthStart, $monthEnd])
            ->whereNotNull('bayar')
            ->where('bayar', '>', 0)
            ->orderByDesc('tanggal_penjualan')
            ->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'date' => $p->tanggal_penjualan,
                'label' => 'Penjualan Sparepart',
                'customer' => $p->customer_name ?: ($p->user->name ?? '-'),
                'amount' => (float) $p->bayar,
                'type' => 'sparepart',
            ]);

        $transactions = $serviceRows->merge($spareRows)
            ->sortByDesc('date')
            ->values();

        // ── Monthly totals per category ──────────────────────────────────
        $serviceTotal = $serviceRows->sum('amount');
        $spareTotal = $spareRows->sum('amount');
        $grandTotal = $serviceTotal + $spareTotal;

        // ── 12-month chart data (current year) ──────────────────────────
        // Two queries for the whole year (was 24), grouped by month in PHP.
        $serviceByMonth = Service::whereBetween('tanggal_service', [$yearStart, $yearEnd])
            ->where('bayar_service', '>', 0)
            ->get(['tanggal_service', 'bayar_service'])
            ->groupBy(fn ($s) => Carbon::parse($s->tanggal_service)->month)
            ->map(fn ($rows) => (float) $rows->sum('bayar_service'));

        $spareByMonth = PenjualanSparepart::whereBetween('tanggal_penjualan', [$yearStart, $yearEnd])
            ->where('bayar', '>', 0)
            ->get(['tanggal_penjualan', 'bayar'])
            ->groupBy(fn ($p) => Carbon::parse($p->tanggal_penjualan)->month)
            ->map(fn ($rows) => (float) $rows->sum('bayar'));

        $months = collect(range(1, 12))->map(function ($m) use ($serviceByMonth, $spareByMonth) {
            $svc = $serviceByMonth->get($m, 0.0);
            $spr = $spareByMonth->get($m, 0.0);

            return [
                'month' => $m,
                'service' => $svc,
                'sparepart' => $spr,
                'total' => $svc + $spr,
            ];
        });

        // ── Available years (for year selector) ─────────────────────────
        $firstService = Service::min('tanggal_service');
        $firstSpare = PenjualanSparepart::min('tanggal_penjualan');
        $firstYear = min(
            $firstService ? Carbon::parse($firstService)->year : now()->year,
            $firstSpare ? Carbon::parse($firstSpare)->year : now()->year,
        );
        $availableYears = range($firstYear, now()->year);

        return Inertia::render('income', [
            'transactions' => $transactions,
            'serviceTotal' => $serviceTotal,
            'spareTotal' => $spareTotal,
            'grandTotal' => $grandTotal,
            'monthlyChart' => $months,
            'currentYear' => $year,
            'currentMonth' => $month,
            'availableYears' => $availableYears,
        ]);
    }
}
