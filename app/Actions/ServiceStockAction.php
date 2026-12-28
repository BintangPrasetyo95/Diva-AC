<?php

namespace App\Actions;

use App\Models\Service;
use App\Models\Sparepart;
use App\Models\StockMovement;
use Closure;
use Illuminate\Validation\ValidationException;

/**
 * Keeps the stock in step with the parts on a service. A service holds its parts from the moment it is
 * saved; cancelling or deleting it gives them back.
 */
class ServiceStockAction
{
    /**
     * Runs $save and moves the difference it made. Call it in a transaction: a refusal must undo $save.
     *
     * @param  array<int, int|string>  $partIds  The parts that $save puts on the service.
     *
     * @throws ValidationException When there is not enough stock.
     */
    public function execute(Service $service, array $partIds, Closure $save): void
    {
        $before = $this->held($service);

        // Before $save, and always by id, so that two services with the same parts cannot deadlock.
        $parts = Sparepart::withTrashed()
            ->whereIn('id', [...array_keys($before), ...$partIds])
            ->orderBy('id')->lockForUpdate()->get();

        $save();

        $after = $this->held($service);

        foreach ($parts as $part) {
            $had = $before[$part->id] ?? 0;
            $needs = $after[$part->id] ?? 0;

            if ($needs - $had > $part->stock_sparepart && $needs > $had) {
                $available = $had + $part->stock_sparepart;

                throw ValidationException::withMessages([
                    'spareparts' => "Not enough stock for {$part->nama_sparepart}: {$available} available, {$needs} requested.",
                ]);
            }

            $change = $had - $needs;

            if ($change > 0) {
                // Services from before the stock history never took anything, so they give nothing back.
                $change = min($change, $this->taken($service, $part));
            }

            $part->moveStock($change, StockMovement::SERVICE, $service);
        }
    }

    /** @return array<int, int> Part id => quantity. */
    private function held(Service $service): array
    {
        if ($service->trashed() || $service->status_service === 'batal') {
            return [];
        }

        return $service->spareparts()->withTrashed()->get()
            ->mapWithKeys(fn (Sparepart $part) => [$part->id => (int) $part->pivot->jumlah])->all();
    }

    private function taken(Service $service, Sparepart $part): int
    {
        return max(0, -(int) StockMovement::where('id_service', $service->id)
            ->where('id_sparepart', $part->id)
            ->whereNotNull('stock_after')
            ->sum('change'));
    }
}
