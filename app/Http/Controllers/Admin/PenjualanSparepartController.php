<?php

namespace App\Http\Controllers\Admin;

use App\Actions\SyncSparepartsAction;
use App\Http\Controllers\Controller;
use App\Models\PenjualanSparepart;
use App\Models\Sparepart;
use App\Models\StockMovement;
use App\Support\ListQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PenjualanSparepartController extends Controller
{
    /** Sort keys accepted from the query string and their columns. */
    private const SORTABLE = ['date' => 'created_at', 'customer' => 'customer_name', 'total' => 'total_harga'];

    public function index(Request $request): Response
    {
        $filters = ListQuery::filters($request, array_keys(self::SORTABLE), 'date', 'desc', ['pending', 'selesai', 'batal'])
            + ListQuery::dates($request);

        $query = ListQuery::search(
            PenjualanSparepart::with(['spareparts']),
            ['id', 'customer_name', 'address'],
            $filters['search'],
            fn ($group, string $like) => $group
                ->when(ListQuery::canBePhone($like), fn ($rows) => $rows->orWhereRaw(ListQuery::lowerLike('customer_phone'), [$like]))
                ->orWhereHas('spareparts', fn ($part) => $part->whereRaw(ListQuery::lowerLike('nama_sparepart'), [$like])),
        );

        // The day the page shows with each order.
        ListQuery::between($query, 'created_at', $filters);

        if ($filters['filter'] !== '') {
            $query->where('status', $filters['filter']);
        }

        $query->orderBy(self::SORTABLE[$filters['sort']], $filters['dir'])->orderBy('id', 'desc');

        $orders = ListQuery::paginate($query, $request)
            ->through(function ($order) {
                return [
                    'id' => $order->id,
                    'customer_name' => $order->customer_name ?? '-',
                    'customer_phone' => $order->customer_phone ?? '-',
                    'address' => $order->address ?? '-',
                    'tanggal_penjualan' => $order->tanggal_penjualan,
                    'total_harga' => $order->total_harga,
                    'status' => $order->status,
                    'created_at' => $order->created_at,
                    'items' => $order->spareparts->map(function ($sp) {
                        return [
                            'id_sparepart' => $sp->id,
                            'nama_sparepart' => $sp->nama_sparepart,
                            'jumlah' => $sp->pivot->jumlah,
                            'harga_satuan' => $sp->pivot->harga_satuan,
                        ];
                    }),
                ];
            });

        return Inertia::render('spareparts/sell', [
            'orders' => $orders,
            'filters' => $filters,
            // Closure: only evaluated on full page visits, not on list reloads (search/sort/page).
            'spareparts' => fn () => Sparepart::where('stock_sparepart', '>', 0)->orderBy('nama_sparepart')->get(),
        ]);
    }

    public function verify(Request $request, $id)
    {
        return DB::transaction(function () use ($id) {
            // Lock before checking the status, so two requests cannot both pass it.
            $order = PenjualanSparepart::lockForUpdate()->findOrFail($id);

            if ($order->status !== 'pending') {
                return $this->refuse('sell_err_verify_pending', 'Only pending orders can be verified.');
            }

            // Lock parts by id so concurrent orders cannot deadlock. Include deleted
            // parts: the relation hides them, which would sell them without a deduction.
            $spareparts = $order->spareparts()->withTrashed()
                ->orderBy('sparepart.id')->lockForUpdate()->get();

            // Check every part before deducting any.
            foreach ($spareparts as $sparepart) {
                if ($sparepart->trashed()) {
                    return $this->refuse(
                        'sell_err_part_deleted',
                        '{name} has been deleted from inventory. Edit and save the order to drop it (the total is recalculated), or cancel the order.',
                        ['name' => $sparepart->nama_sparepart],
                    );
                }

                if ($sparepart->stock_sparepart < $sparepart->pivot->jumlah) {
                    return $this->refuse(
                        'sell_err_short_stock',
                        'Not enough stock for {name}: {available} available, {requested} requested.',
                        [
                            'name' => $sparepart->nama_sparepart,
                            'available' => $sparepart->stock_sparepart,
                            'requested' => $sparepart->pivot->jumlah,
                        ],
                    );
                }
            }

            foreach ($spareparts as $sparepart) {
                $sparepart->moveStock(-$sparepart->pivot->jumlah, StockMovement::ORDER, $order);
            }

            // A verified order counts as fully paid.
            $order->update([
                'status' => 'selesai',
                'bayar' => $order->total_harga,
                'kembali' => 0,
            ]);

            return back()->with('status', 'order-verified');
        });
    }

    public function cancel(Request $request, $id)
    {
        return DB::transaction(function () use ($id) {
            $order = PenjualanSparepart::lockForUpdate()->findOrFail($id);

            if ($order->status !== 'pending') {
                return $this->refuse('sell_err_cancel_pending', 'Only pending orders can be cancelled.');
            }

            $order->update(['status' => 'batal']);

            return back()->with('status', 'order-cancelled');
        });
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_phone' => 'required|string|max:50',
            'address' => 'required|string|max:1000',
            'items' => 'required|array|min:1|max:'.SyncSparepartsAction::MAX_LINES,
            'items.*.id' => 'required|integer|exists:sparepart,id',
            'items.*.jumlah' => 'required|integer|min:1|max:'.SyncSparepartsAction::MAX_QUANTITY,
            'items.*.harga_satuan' => 'required|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
        ]);

        return DB::transaction(function () use ($validated, $id) {
            $order = PenjualanSparepart::lockForUpdate()->findOrFail($id);

            if ($order->status !== 'pending') {
                return $this->refuse('sell_err_update_pending', 'Only pending orders can be updated.');
            }

            $order->update([
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'],
                'address' => $validated['address'],
            ]);

            $action = new SyncSparepartsAction;
            $totalHarga = $action->execute($order, $validated['items'] ?? []);

            $order->update(['total_harga' => $totalHarga]);

            return back()->with('status', 'order-updated');
        });
    }

    /**
     * Go back with an error toast. The UI language is only known in the browser,
     * so send a translation key; $message is the English fallback.
     *
     * @param  array<string, string|int>  $params  Values for the {placeholders}.
     */
    private function refuse(string $key, string $message, array $params = []): RedirectResponse
    {
        foreach ($params as $name => $value) {
            $message = str_replace('{'.$name.'}', (string) $value, $message);
        }

        Inertia::flash('toast', ['type' => 'error', 'message' => $message, 'key' => $key, 'params' => $params]);

        return back();
    }
}
