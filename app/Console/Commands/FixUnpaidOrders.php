<?php

namespace App\Console\Commands;

use App\Models\PenjualanSparepart;
use App\Models\Service;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Console\Formatter\OutputFormatter;

class FixUnpaidOrders extends Command
{
    protected $signature = 'orders:fix-unpaid
        {ids?* : Only these order ids (default: every listed order)}
        {--apply : Mark the listed orders as fully paid (without this, nothing is changed)}';

    protected $description = 'Find verified part orders that were never counted as income; with --apply, mark them as fully paid';

    public function handle(): int
    {
        $ids = $this->argument('ids');

        // An id that is wrong must never widen the selection, so stop.
        foreach ($ids as $id) {
            if (! ctype_digit((string) $id)) {
                $this->error('"'.OutputFormatter::escape((string) $id).'" is not an order id. Nothing was changed.');

                return self::FAILURE;
            }
        }

        $orders = $this->unpaidOrders()
            ->with('user')
            ->when($ids, fn (Builder $query) => $query->whereKey($ids))
            ->orderBy('id')
            ->get();

        if ($skipped = array_diff(array_map(intval(...), $ids), $orders->modelKeys())) {
            $this->warn('Not a verified, unpaid order, so skipped: '.implode(', ', $skipped));
        }

        if ($orders->isEmpty()) {
            $this->info('No verified orders with 0 paid.');
        } else {
            $this->info("{$orders->count()} verified order(s) with 0 paid, Rp ".$this->rupiah($orders->sum('total_harga')).' in total:');
            $this->table(['ID', 'Date', 'Customer', 'Total (Rp)'], $orders->map(fn (PenjualanSparepart $order) => [
                $order->id,
                $order->tanggal_penjualan,
                OutputFormatter::escape((string) ($order->customer_name ?: $order->user?->name)),
                $this->rupiah($order->total_harga),
            ])->all());
        }

        $this->listUnpaidServices();

        if (! $this->option('apply')) {
            $this->line('Preview only, nothing was changed.'.($orders->isEmpty() ? '' : ' Run again with --apply to mark the ORDERS above as fully paid. To leave some out, give only the ids you want.'));

            return self::SUCCESS;
        }

        $changed = 0;

        foreach ($orders->modelKeys() as $id) {
            // Repeats the conditions, so an order that changed meanwhile is left alone.
            $changed += $this->unpaidOrders()->whereKey($id)->update(['bayar' => DB::raw('total_harga')]);
        }

        $this->info("{$changed} order(s) marked as fully paid. They now count as income on their sale date.");

        return self::SUCCESS;
    }

    /** @return Builder<PenjualanSparepart> */
    private function unpaidOrders(): Builder
    {
        return PenjualanSparepart::query()->where('status', 'selesai')->where('bayar', 0)->where('total_harga', '>', 0);
    }

    /** Services are only listed: a completed one may really be unpaid, and only a receipt can tell. */
    private function listUnpaidServices(): void
    {
        $services = Service::with('mobil.pelanggan')
            ->where('status_service', 'selesai')
            ->where('bayar_service', 0)
            ->orderBy('id')
            ->get();

        if ($services->isEmpty()) {
            return;
        }

        $this->warn("{$services->count()} completed service(s) with 0 paid. This command never changes them; check each one against its receipt:");
        $this->table(['ID', 'Date', 'Customer', 'Plate', 'Total (Rp)'], $services->map(fn (Service $service) => [
            $service->id,
            $service->tanggal_service,
            OutputFormatter::escape((string) $service->mobil?->pelanggan?->name),
            OutputFormatter::escape((string) $service->mobil?->no_polisi),
            $this->rupiah($service->total_service),
        ])->all());
    }

    private function rupiah(mixed $amount): string
    {
        return number_format((float) $amount, 0, ',', '.');
    }
}
