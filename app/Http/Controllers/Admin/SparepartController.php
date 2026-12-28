<?php

namespace App\Http\Controllers\Admin;

use App\Actions\SyncSparepartsAction;
use App\Actions\UploadImageAction;
use App\Http\Controllers\Controller;
use App\Models\Sparepart;
use App\Models\StockMovement;
use App\Support\ListQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SparepartController extends Controller
{
    /** Sort key (query string) => column. */
    private const SORTABLE = [
        'id' => 'id',
        'name' => 'nama_sparepart',
        'category' => 'tipe_sparepart',
        'stock' => 'stock_sparepart',
        'price' => 'harga_sparepart',
    ];

    public function index(Request $request): Response
    {
        $filters = ListQuery::filters($request, array_keys(self::SORTABLE), 'name', 'asc', ['Normal', 'Low', 'Out of Stock']);

        $query = ListQuery::search(Sparepart::query(), ['nama_sparepart', 'tipe_sparepart', 'id'], $filters['search']);

        match ($filters['filter']) {
            'Normal' => $query->where('stock_sparepart', '>=', 5),
            'Low' => $query->where('stock_sparepart', '>', 0)->where('stock_sparepart', '<', 5),
            'Out of Stock' => $query->where('stock_sparepart', '<=', 0),
            default => null,
        };

        $query->orderBy(self::SORTABLE[$filters['sort']], $filters['dir'])->orderBy('id', 'desc');

        return Inertia::render('inventory', [
            'spareparts' => ListQuery::paginate($query, $request),
            'filters' => $filters,
            'stats' => [
                'totalItems' => Sparepart::count(),
                'lowStockItems' => Sparepart::where('stock_sparepart', '>', 0)->where('stock_sparepart', '<', 5)->count(),
                'totalValue' => (float) Sparepart::sum(DB::raw('harga_sparepart * stock_sparepart')),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama_sparepart' => 'required|string|max:100',
            'tipe_sparepart' => 'required|string|max:50',
            'harga_sparepart' => 'required|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            'stock_sparepart' => 'required|integer|min:0|max:2147483647', // an integer column
            'is_public' => 'required|boolean',
            'image_file' => 'nullable|image|max:2048',
            'keterangan' => 'nullable|string',
        ]);

        if ($request->hasFile('image_file')) {
            $action = new UploadImageAction;
            $path = $action->execute($request->file('image_file'), 'spareparts');
            $validated['image'] = $path;
        }

        unset($validated['image_file']);

        DB::transaction(function () use ($validated) {
            $stock = (int) $validated['stock_sparepart'];

            Sparepart::create([...$validated, 'stock_sparepart' => 0])->moveStock($stock, StockMovement::NEW_PART);
        });

        return back()->with('success', 'Sparepart created successfully');
    }

    public function update(Request $request, Sparepart $sparepart): RedirectResponse
    {
        $validated = $request->validate([
            'nama_sparepart' => 'required|string|max:100',
            'tipe_sparepart' => 'required|string|max:50',
            'harga_sparepart' => 'required|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            'stock_sparepart' => 'required|integer|min:0|max:2147483647', // an integer column
            'opened_stock' => 'nullable|integer', // the stock that the form showed when it was opened
            'is_public' => 'required|boolean',
            'image_file' => 'nullable|image|max:2048',
            'keterangan' => 'nullable|string',
        ]);

        if ($request->hasFile('image_file')) {
            $action = new UploadImageAction;
            $path = $action->execute($request->file('image_file'), 'spareparts');
            $validated['image'] = $path;
        }

        unset($validated['image_file']);

        $oldImage = $sparepart->image;
        $stock = (int) $validated['stock_sparepart'];
        $openedStock = $validated['opened_stock'] ?? null;
        unset($validated['stock_sparepart'], $validated['opened_stock']);

        DB::transaction(function () use ($sparepart, $validated, $stock, $openedStock) {
            $current = (int) Sparepart::whereKey($sparepart->id)->lockForUpdate()->value('stock_sparepart');
            $sparepart->update($validated);

            // A service or order can use the part while the form is open: do not put the old stock back.
            if ($openedStock !== null && $stock === (int) $openedStock) {
                return;
            }

            if ($openedStock !== null && $current !== (int) $openedStock) {
                DB::afterRollBack(fn () => (new UploadImageAction)->delete($validated['image'] ?? null));

                throw ValidationException::withMessages([
                    'stock_sparepart' => "The stock changed to {$current} while this form was open.",
                ]);
            }

            $sparepart->stock_sparepart = $current;
            $sparepart->syncOriginalAttribute('stock_sparepart');
            $sparepart->moveStock($stock - $current, StockMovement::MANUAL);
        });

        if ($sparepart->image !== $oldImage) {
            (new UploadImageAction)->delete($oldImage);
        }

        return back()->with('success', 'Sparepart updated successfully');
    }

    /** Where the part went and came from, newest first. */
    public function history(Request $request, Sparepart $sparepart): Response
    {
        $movements = ListQuery::paginate(
            StockMovement::where('id_sparepart', $sparepart->id)->with([
                'service.mobil' => fn ($car) => $car->withTrashed(),
                'service.mobil.pelanggan' => fn ($owner) => $owner->withTrashed(),
                'order',
                'user',
            ])->orderByDesc('id'),
            $request,
        )->through(fn (StockMovement $movement) => [
            'id' => $movement->id,
            'date' => $movement->created_at,
            'change' => $movement->change,
            'stock_after' => $movement->stock_after,
            'reason' => $movement->reason,
            'user' => $movement->user?->name,
            'service' => $movement->service ? [
                'id' => $movement->service->id,
                'deleted' => $movement->service->trashed(),
                'plate' => $movement->service->mobil?->no_polisi,
                'customer' => $movement->service->mobil?->pelanggan?->name,
            ] : null,
            'order' => $movement->order ? [
                'id' => $movement->order->id,
                'deleted' => $movement->order->trashed(),
                'customer' => $movement->order->customer_name,
            ] : null,
        ]);

        return Inertia::render('inventory-history', [
            'part' => $sparepart->only(['id', 'nama_sparepart', 'stock_sparepart']),
            'movements' => $movements,
        ]);
    }

    public function destroy(Sparepart $sparepart): RedirectResponse
    {

        $sparepart->delete();

        return back()->with('success', 'Sparepart deleted successfully');
    }
}
