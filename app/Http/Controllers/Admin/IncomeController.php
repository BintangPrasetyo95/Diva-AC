<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PenjualanSparepart;
use App\Models\Service;
use App\Support\Income;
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
        $months = Income::byMonth(Carbon::create($year, 1, 1), 12);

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
