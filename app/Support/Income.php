<?php

namespace App\Support;

use App\Models\PenjualanSparepart;
use App\Models\Service;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

/** What was paid for services and spare parts, per month. */
class Income
{
    /**
     * Two queries, grouped in PHP so that it works on every database.
     *
     * @return Collection<int, array{year: int, month: int, service: float, sparepart: float, total: float}>
     */
    public static function byMonth(CarbonInterface $firstMonth, int $count): Collection
    {
        $first = $firstMonth->copy()->startOfMonth();
        $last = $first->copy()->addMonths($count - 1)->endOfMonth();

        // Ranges (not whereYear/whereMonth) so the date columns stay index-friendly.
        $sums = fn (Builder $query, string $date, string $amount) => $query
            ->whereBetween($date, [$first->toDateString(), $last->toDateString()])
            ->where($amount, '>', 0)
            ->toBase()
            ->get([$date, $amount])
            ->groupBy(fn ($row) => substr($row->$date, 0, 7))
            ->map(fn (Collection $rows) => (float) $rows->sum($amount));

        $services = $sums(Service::query(), 'tanggal_service', 'bayar_service');
        $spareparts = $sums(PenjualanSparepart::query(), 'tanggal_penjualan', 'bayar');

        return collect(range(0, $count - 1))->map(function (int $offset) use ($first, $services, $spareparts) {
            $month = $first->copy()->addMonths($offset);
            $service = $services->get($month->format('Y-m'), 0.0);
            $sparepart = $spareparts->get($month->format('Y-m'), 0.0);

            return [
                'year' => $month->year,
                'month' => $month->month,
                'service' => $service,
                'sparepart' => $sparepart,
                'total' => $service + $sparepart,
            ];
        });
    }
}
