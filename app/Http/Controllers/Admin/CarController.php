<?php

namespace App\Http\Controllers\Admin;

use App\Actions\CreateCustomerAndCarAction;
use App\Http\Controllers\Controller;
use App\Models\Mobil;
use App\Models\Pelanggan;
use App\Support\ListQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CarController extends Controller
{
    /** Sort key (query string) => column ('customer' sorts by the owner's name). */
    private const SORTABLE = [
        'date' => 'created_at',
        'plate' => 'no_polisi',
        'merk' => 'merk',
        'customer' => null,
    ];

    public function index(Request $request): Response
    {
        $filters = ListQuery::filters($request, array_keys(self::SORTABLE), 'date', 'desc');

        $query = ListQuery::search(
            Mobil::with(['pelanggan', 'services.spareparts']),
            [ListQuery::PLATE, 'merk', 'model', 'id'],
            $filters['search'],
            fn ($group, string $like) => $group->orWhereHas(
                'pelanggan',
                fn ($owner) => $owner->whereRaw(ListQuery::lowerLike('name'), [$like]),
            ),
        );

        $query->orderBy(
            self::SORTABLE[$filters['sort']] ?? Pelanggan::query()->select('name')->whereColumn('users.id', 'mobil.id_pelanggan')->limit(1),
            $filters['dir'],
        )->orderBy('id', 'desc');

        return Inertia::render('cars', [
            'cars' => ListQuery::paginate($query, $request),
            'filters' => $filters,
            'stats' => [
                'totalCars' => Mobil::count(),
                'carsWithService' => Mobil::has('services')->count(),
            ],
            // Closure: only evaluated on full page visits, not on list reloads (search/sort/page).
            'customers' => fn () => Pelanggan::orderBy('name', 'asc')->get()->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->nama_pelanggan,
                'telp' => $c->no_telp,
            ]),
        ]);
    }

    /**
     * Create a new car for an existing customer.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id_pelanggan' => 'required|exists:users,id',
            'merk' => 'required|string|max:50',
            'model' => 'nullable|string|max:50',
            'tahun' => 'nullable|integer|min:1900|max:'.(date('Y') + 1),
            'no_polisi' => 'required|string|max:20|unique:mobil,no_polisi',
            'warna' => 'nullable|string|max:30',
            'keterangan' => 'nullable|string',
        ]);

        Mobil::create($validated);

        return back()->with('success', 'Kendaraan berhasil ditambahkan.');
    }

    /**
     * Create a new customer AND a car for them in one shot.
     */
    public function storeWithNewUser(Request $request): RedirectResponse
    {
        $this->lowercaseEmail($request);

        $validated = $request->validate([
            // Customer fields
            'nama_pelanggan' => 'required|string|max:100',
            'no_telp' => 'required|string|max:20',
            'email' => 'required|email|max:100|unique:users,email',
            'jenis_kelamin' => 'required|in:L,P',
            'alamat' => 'required|string|max:255',
            // Car fields
            'merk' => 'required|string|max:50',
            'model' => 'nullable|string|max:50',
            'tahun' => 'nullable|integer|min:1900|max:'.(date('Y') + 1),
            'no_polisi' => 'required|string|max:20|unique:mobil,no_polisi',
            'warna' => 'nullable|string|max:30',
            'keterangan' => 'nullable|string',
        ]);

        $action = new CreateCustomerAndCarAction;
        $action->execute($validated);

        return back()->with('success', 'Pelanggan dan kendaraan berhasil ditambahkan.');
    }

    /**
     * Update an existing car and/or its owner.
     */
    public function update(Request $request, Mobil $car): RedirectResponse
    {
        $validated = $request->validate([
            'id_pelanggan' => 'required|exists:users,id',
            'merk' => 'required|string|max:50',
            'model' => 'nullable|string|max:50',
            'tahun' => 'nullable|integer|min:1900|max:'.(date('Y') + 1),
            'no_polisi' => 'required|string|max:20|unique:mobil,no_polisi,'.$car->id,
            'warna' => 'nullable|string|max:30',
            'keterangan' => 'nullable|string',
        ]);

        $car->update($validated);

        return back()->with('success', 'Kendaraan berhasil diupdate.');
    }
}
