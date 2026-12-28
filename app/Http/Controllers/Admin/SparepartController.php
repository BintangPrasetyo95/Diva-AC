<?php

namespace App\Http\Controllers\Admin;

use App\Actions\SyncSparepartsAction;
use App\Actions\UploadImageAction;
use App\Http\Controllers\Controller;
use App\Models\Sparepart;
use App\Support\ListQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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

        Sparepart::create($validated);

        return back()->with('success', 'Sparepart created successfully');
    }

    public function update(Request $request, Sparepart $sparepart): RedirectResponse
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

        $oldImage = $sparepart->image;
        $sparepart->update($validated);

        if ($sparepart->wasChanged('image')) {
            (new UploadImageAction)->delete($oldImage);
        }

        return back()->with('success', 'Sparepart updated successfully');
    }

    public function destroy(Sparepart $sparepart): RedirectResponse
    {

        $sparepart->delete();

        return back()->with('success', 'Sparepart deleted successfully');
    }
}
