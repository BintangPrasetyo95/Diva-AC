<?php

namespace App\Http\Controllers\Admin;

use App\Actions\CreateCustomerAndCarAction;
use App\Actions\ServiceStockAction;
use App\Actions\SyncJasasAction;
use App\Actions\SyncSparepartsAction;
use App\Http\Controllers\Controller;
use App\Models\Mekanik;
use App\Models\Mobil;
use App\Models\Pelanggan;
use App\Models\Service;
use App\Models\Sparepart;
use App\Models\User;
use App\Support\ListQuery;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    /** Sort keys accepted from the query string (see sortExpression()). */
    private const SORT_KEYS = ['date', 'customer', 'id', 'car', 'mechanic', 'status', 'total'];

    public function index(Request $request): Response
    {
        $filters = ListQuery::filters($request, self::SORT_KEYS, 'date', 'desc', ['antri', 'proses', 'selesai', 'batal'])
            + ListQuery::dates($request);

        $query = ListQuery::search(
            Service::with(['mobil.pelanggan', 'mekanik', 'spareparts', 'jasas']),
            ['id', 'tipe_service'],
            $filters['search'],
            fn ($group, string $like) => $group
                ->orWhereHas('mobil', fn ($car) => $car->where(fn ($match) => $match
                    ->whereRaw(ListQuery::lowerLike(ListQuery::PLATE), [$like])
                    ->orWhereRaw(ListQuery::lowerLike('merk'), [$like])
                    ->orWhereRaw(ListQuery::lowerLike('model'), [$like])
                    ->orWhereHas('pelanggan', fn ($owner) => $owner->where(fn ($person) => $person
                        ->whereRaw(ListQuery::lowerLike('name'), [$like])
                        ->when(ListQuery::canBePhone($like), fn ($rows) => $rows->orWhereRaw(ListQuery::lowerLike('no_telp'), [$like]))))))
                ->orWhereHas('mekanik.user', fn ($mechanic) => $mechanic->whereRaw(ListQuery::lowerLike('name'), [$like]))
                ->orWhereHas('jasas', fn ($job) => $job->whereRaw(ListQuery::lowerLike('nama_jasa'), [$like])),
        );

        ListQuery::between($query, 'tanggal_service', $filters);

        if ($filters['filter'] !== '') {
            $query->where('status_service', $filters['filter']);
        }

        $query->orderBy($this->sortExpression($filters['sort']), $filters['dir'])->orderBy('id', 'desc');

        $byStatus = Service::query()->selectRaw('status_service, COUNT(*) as aggregate')->groupBy('status_service')->pluck('aggregate', 'status_service');

        return Inertia::render('services', [
            'services' => ListQuery::paginate($query, $request),
            'filters' => $filters,
            'stats' => [
                'total' => (int) $byStatus->sum(),
                'pending' => (int) ($byStatus['antri'] ?? 0),
                'inProgress' => (int) ($byStatus['proses'] ?? 0),
                'completed' => (int) ($byStatus['selesai'] ?? 0),
            ],
            // Closures: only evaluated on full page visits, not on list reloads (search/sort/page).
            'mobils' => fn () => Mobil::with('pelanggan')->get(),
            'mekaniks' => fn () => Mekanik::with('user')->where('aktif', true)->get(),
            'spareparts' => fn () => Sparepart::where('stock_sparepart', '>', 0)->orderBy('nama_sparepart')->get(),
            'users' => fn () => User::where('role', 'customer')->get(),
        ]);
    }

    /**
     * Column or correlated subquery to order by. Related-table sorts use
     * subqueries (not joins) so services with a missing car/mechanic still list.
     */
    private function sortExpression(string $key): mixed
    {
        return match ($key) {
            'id' => 'id',
            'status' => 'status_service',
            'total' => 'total_service',
            'car' => Mobil::query()->select('no_polisi')->whereColumn('mobil.id', 'service.id_mobil')->limit(1),
            'customer' => Pelanggan::query()->select('users.name')
                ->join('mobil', 'mobil.id_pelanggan', '=', 'users.id')
                ->whereColumn('mobil.id', 'service.id_mobil')->limit(1),
            'mechanic' => User::query()->select('users.name')
                ->join('mekanik', 'mekanik.user_id', '=', 'users.id')
                ->whereColumn('mekanik.id', 'service.id_mekanik')->limit(1),
            default => 'tanggal_service',
        };
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id_mobil' => 'required|exists:mobil,id',
            'id_mekanik' => 'required|exists:mekanik,id',
            'tanggal_service' => 'required|date',
            'tipe_service' => 'required|string|max:255',
            'harga_service' => 'required|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            'status_service' => 'required|in:antri,proses,selesai,batal',
            'bayar_service' => 'nullable|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            ...self::lineRules(),
        ]);

        return DB::transaction(function () use ($validated) {
            // The column is NOT NULL, so an explicit null means "nothing paid yet".
            $service = Service::create([...$validated, 'bayar_service' => $validated['bayar_service'] ?? 0]);

            $this->withStock($service, $validated, fn () => $this->syncLines($service, $validated));

            return back()->with('success', 'Service record created successfully');
        });
    }

    public function storeWithNewCar(Request $request): RedirectResponse
    {
        $this->lowercaseEmail($request, 'customer_email');

        $validated = $request->validate([
            'id_pelanggan' => ['required', Rule::unless($request->input('id_pelanggan') === 'new', [
                'integer',
                Rule::exists('users', 'id')->where(fn ($query) => $query->where('role', 'customer')->whereNull('deleted_at')),
            ])],
            'customer_name' => 'required_if:id_pelanggan,new|nullable|string|max:255',
            'customer_email' => 'required_if:id_pelanggan,new|nullable|email|max:255|unique:users,email',
            'customer_phone' => 'nullable|string|max:20',
            'no_polisi' => 'required|string|max:20|unique:mobil,no_polisi',
            'merk' => 'required|string|max:50',
            'tipe' => 'required|string|max:50',
            'warna' => 'nullable|string|max:30',
            'id_mekanik' => 'required|exists:mekanik,id',
            'tanggal_service' => 'required|date',
            'tipe_service' => 'required|string|max:255',
            'harga_service' => 'required|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            'status_service' => 'required|in:antri,proses,selesai,batal',
            'bayar_service' => 'nullable|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            ...self::lineRules(),
        ]);

        return DB::transaction(function () use ($validated) {
            if ($validated['id_pelanggan'] === 'new') {
                $mappedData = [
                    'nama_pelanggan' => $validated['customer_name'],
                    'email' => $validated['customer_email'] ?? null,
                    'no_telp' => $validated['customer_phone'] ?? '-',
                    'merk' => $validated['merk'],
                    'model' => $validated['tipe'],
                    'no_polisi' => $validated['no_polisi'],
                    'warna' => $validated['warna'] ?? null,
                ];

                $action = new CreateCustomerAndCarAction;
                $mobil = $action->execute($mappedData);
            } else {
                $mobil = Mobil::create([
                    'id_pelanggan' => $validated['id_pelanggan'],
                    'merk' => $validated['merk'],
                    'model' => $validated['tipe'],
                    'no_polisi' => $validated['no_polisi'],
                    'warna' => $validated['warna'] ?? null,
                ]);
            }

            $serviceData = [
                'id_mobil' => $mobil->id,
                'id_mekanik' => $validated['id_mekanik'],
                'tanggal_service' => $validated['tanggal_service'],
                'tipe_service' => $validated['tipe_service'],
                'harga_service' => $validated['harga_service'],
                'status_service' => $validated['status_service'],
                'bayar_service' => $validated['bayar_service'] ?? 0,
                'catatan' => $validated['catatan'] ?? null,
            ];

            $service = Service::create($serviceData);

            $this->withStock($service, $validated, fn () => $this->syncLines($service, $validated));

            return back()->with('success', 'Service and vehicle created successfully');
        });
    }

    public function show($id, Request $request): Response
    {
        $service = Service::with(['mobil.pelanggan', 'mekanik', 'spareparts', 'jasas'])->findOrFail($id);

        if ($request->user()->role === 'customer' && $service->mobil?->id_pelanggan !== $request->user()->id) {
            abort(403, 'Unauthorized');
        }

        // These lists only feed the staff edit form. Customers may view their own
        // service, so never send them other customers' cars and contact details.
        $isStaff = in_array($request->user()->role, ['admin', 'mekanik'], true);

        return Inertia::render('services/details', [
            'id' => $id,
            'service' => $service,
            'mobils' => $isStaff ? Mobil::with('pelanggan')->get() : [],
            'mekaniks' => $isStaff ? Mekanik::with('user')->where('aktif', true)->get() : [],
            'spareparts' => $isStaff ? Sparepart::where('stock_sparepart', '>', 0)->orderBy('nama_sparepart')->get() : [],
            'users' => $isStaff ? User::where('role', 'customer')->get() : [],
        ]);
    }

    public function update(Request $request, Service $service): RedirectResponse
    {
        $validated = $request->validate([
            'id_mobil' => 'required|exists:mobil,id',
            'id_mekanik' => 'required|exists:mekanik,id',
            'tanggal_service' => 'required|date',
            'tipe_service' => 'required|string|max:255',
            'harga_service' => 'required|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            'status_service' => 'required|in:antri,proses,selesai,batal',
            'bayar_service' => 'nullable|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            ...self::lineRules(),
        ]);

        return DB::transaction(function () use ($validated, $service) {
            $service = Service::lockForUpdate()->findOrFail($service->id);

            $this->withStock($service, $validated, function () use ($validated, $service) {
                $service->update([
                    'id_mobil' => $validated['id_mobil'],
                    'id_mekanik' => $validated['id_mekanik'],
                    'tanggal_service' => $validated['tanggal_service'],
                    'tipe_service' => $validated['tipe_service'],
                    'harga_service' => $validated['harga_service'],
                    'status_service' => $validated['status_service'],
                    // The edit form does not send a payment: keep the stored one unless given.
                    'bayar_service' => $validated['bayar_service'] ?? $service->bayar_service,
                    'catatan' => $validated['catatan'] ?? null,
                ]);

                $this->syncLines($service, $validated);
            });

            return back()->with('success', 'Service record updated successfully');
        });
    }

    public function pay(Request $request, Service $service): RedirectResponse
    {
        $validated = $request->validate([
            'is_paid' => 'required|boolean',
        ]);

        $service->update([
            'bayar_service' => $validated['is_paid'] ? $service->total_service : 0,
        ]);

        return redirect()->back()->with('success', 'Status pembayaran berhasil diubah');
    }

    public function destroy(Service $service): RedirectResponse
    {
        DB::transaction(function () use ($service) {
            $service = Service::lockForUpdate()->findOrFail($service->id);

            $this->withStock($service, [], fn () => $service->delete());
        });

        return back()->with('success', 'Service record deleted successfully');
    }

    /**
     * Rules for the note and the part and labour lines. The limits keep every value within its column.
     *
     * @return array<string, string>
     */
    private static function lineRules(): array
    {
        return [
            'catatan' => 'nullable|string|max:5000',
            'spareparts' => 'nullable|array|max:'.SyncSparepartsAction::MAX_LINES,
            'spareparts.*.id' => 'required|integer|exists:sparepart,id',
            'spareparts.*.jumlah' => 'required|integer|min:1|max:'.SyncSparepartsAction::MAX_QUANTITY,
            'spareparts.*.harga_satuan' => 'required|numeric|min:0|max:'.SyncSparepartsAction::MAX_AMOUNT,
            'jasas' => 'nullable|array|max:'.SyncSparepartsAction::MAX_LINES,
            'jasas.*.nama_jasa' => 'required|string|max:255',
            'jasas.*.harga_jasa' => 'required|numeric|min:0|max:2147483647', // an integer column
            'jasas.*.jumlah' => 'nullable|integer|min:1|max:'.SyncSparepartsAction::MAX_QUANTITY,
        ];
    }

    /** Save a service and take its parts from the stock, or give them back. */
    private function withStock(Service $service, array $validated, Closure $save): void
    {
        (new ServiceStockAction)->execute($service, array_column($validated['spareparts'] ?? [], 'id'), $save);
    }

    /**
     * Save the part and labour lines, then set the totals from them so an
     * invoice always adds up. Only a service without labour lines uses the
     * submitted harga_service.
     */
    private function syncLines(Service $service, array $validated): void
    {
        $totalSparepart = (new SyncSparepartsAction)->execute($service, $validated['spareparts'] ?? []);
        $totalJasa = (new SyncJasasAction)->execute($service, $validated['jasas'] ?? []);

        $hargaService = empty($validated['jasas']) ? $validated['harga_service'] : $totalJasa;

        SyncSparepartsAction::ensureStorable($hargaService + $totalSparepart, 'harga_service');

        $service->update([
            'harga_service' => $hargaService,
            'total_service' => $hargaService + $totalSparepart,
        ]);
    }
}
