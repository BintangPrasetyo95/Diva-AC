<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Mobil;
use App\Models\Pelanggan;
use App\Support\ListQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    /** Sort key (query string) => column. */
    private const SORTABLE = [
        'joined' => 'created_at',
        'name' => 'name',
        'id' => 'id',
        'cars' => 'mobils_count',
    ];

    public function index(Request $request): Response
    {
        $filters = ListQuery::filters($request, array_keys(self::SORTABLE), 'joined', 'desc', ['L', 'P']);

        $query = ListQuery::search(
            Pelanggan::with('mobils')->withCount('mobils'),
            ['name', 'no_telp', 'email', 'id'],
            $filters['search'],
        );

        if ($filters['filter'] !== '') {
            $query->where('jenis_kelamin', $filters['filter']);
        }

        $query->orderBy(self::SORTABLE[$filters['sort']], $filters['dir'])->orderBy('id', 'desc');

        $now = now();

        return Inertia::render('customers', [
            'customers' => ListQuery::paginate($query, $request),
            'filters' => $filters,
            'stats' => [
                'totalCustomers' => Pelanggan::count(),
                'totalVehicles' => Mobil::whereHas('pelanggan')->count(),
                'newThisMonth' => Pelanggan::whereBetween('created_at', [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()])->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->lowercaseEmail($request);

        $validated = $request->validate([
            'nama_pelanggan' => 'required|string|max:100',
            'username' => 'nullable|string|max:255|unique:users,username',
            'no_telp' => 'required|string|max:20',
            'email' => 'required|email|max:100|unique:users,email',
            'password' => ['nullable', 'string', Password::default(), 'confirmed'],
            'jenis_kelamin' => 'required|in:L,P',
            'alamat' => 'required|string|max:255',
        ]);

        if (! empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        Pelanggan::create($validated);

        return back()->with('success', 'Customer created successfully');
    }

    public function update(Request $request, Pelanggan $customer): RedirectResponse
    {
        $this->lowercaseEmail($request);

        $validated = $request->validate([
            'nama_pelanggan' => 'required|string|max:100',
            'username' => 'nullable|string|max:255|unique:users,username,'.$customer->id,
            'no_telp' => 'required|string|max:20',
            'email' => 'required|email|max:100|unique:users,email,'.$customer->id,
            'password' => ['nullable', 'string', Password::default(), 'confirmed'],
            'jenis_kelamin' => 'required|in:L,P',
            'alamat' => 'required|string|max:255',
        ]);

        if (! empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $customer->fill($validated);
        $customer->unverifyChangedEmail();
        $customer->save();

        return back()->with('success', 'Customer updated successfully');
    }

    public function destroy(Pelanggan $customer): RedirectResponse
    {

        // Delete cars first (or let cascade if configured, but here we restrict)
        $customer->mobils()->delete();
        $customer->delete();

        return back()->with('success', 'Customer deleted successfully');
    }

    // Mobil Management
    public function storeMobil(Request $request, Pelanggan $customer): RedirectResponse
    {
        $validated = $request->validate([
            'merk' => 'required|string|max:50',
            'model' => 'nullable|string|max:50',
            'tahun' => 'nullable|integer|min:1900|max:'.(date('Y') + 1),
            'no_polisi' => 'required|string|max:20|unique:mobil,no_polisi',
            'warna' => 'nullable|string|max:30',
            'keterangan' => 'nullable|string',
        ]);

        $customer->mobils()->create($validated);

        return back()->with('success', 'Vehicle added successfully');
    }
}
