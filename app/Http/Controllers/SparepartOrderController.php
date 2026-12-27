<?php

namespace App\Http\Controllers;

use App\Actions\SyncSparepartsAction;
use App\Models\PenjualanSparepart;
use App\Models\Sparepart;
use App\Models\StoreSetting;
use App\Rules\Turnstile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class SparepartOrderController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_phone' => 'required|string|max:50',
            'address' => 'required|string|max:1000',
            'items' => 'required|array|min:1|max:'.SyncSparepartsAction::MAX_LINES,
            'items.*.partId' => [
                'required',
                'integer',
                Rule::exists('sparepart', 'id')->where(fn ($query) => $query->where('is_public', true)->whereNull('deleted_at')),
            ],
            'items.*.jumlah' => 'nullable|integer|min:1|max:'.SyncSparepartsAction::MAX_QUANTITY,
            'cf-turnstile-response' => ['required', 'string', new Turnstile],
        ]);

        return DB::transaction(function () use ($request, $validated) {
            // Create Order
            $order = PenjualanSparepart::create([
                // Shows the order in the customer's account. Staff who order for someone else are not the buyer.
                'id_user' => $request->user()?->isCustomer() ? $request->user()->id : null,
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'],
                'address' => $validated['address'],
                'tanggal_penjualan' => now()->toDateString(),
                'total_harga' => 0, // Temporarily 0, will be updated by action
                'status' => 'pending',
            ]);

            $action = new SyncSparepartsAction;
            $totalHarga = $action->execute($order, $validated['items'] ?? []);

            $order->update(['total_harga' => $totalHarga]);

            // Generate WhatsApp Link
            $storeSettings = StoreSetting::query()->first();
            $waNumber = $storeSettings->whatsapp ?? '628117998851';

            // Format WhatsApp Message
            $message = "Halo Diva AC,\n\nSaya ingin memesan sparepart berikut:\n\n";
            $message .= "*Detail Pemesan:*\n";
            $message .= 'Nama: '.$order->customer_name."\n";
            $message .= 'No. HP: '.$order->customer_phone."\n";
            $message .= 'Alamat: '.$order->address."\n\n";

            $message .= '*Pesanan (Order #'.$order->id."):*\n";

            foreach ($validated['items'] as $item) {
                $sparepart = Sparepart::findOrFail($item['partId']);
                $jumlah = $item['jumlah'] ?? 1;
                $message .= '- '.$sparepart->nama_sparepart.' ('.$jumlah."x)\n";
            }

            $message .= "\n*Total Harga: Rp ".number_format($totalHarga, 0, ',', '.')."*\n\n";
            $message .= 'Mohon informasi ketersediaan dan total pembayarannya. Terima kasih.';

            $waUrl = 'https://wa.me/'.$waNumber.'?text='.urlencode($message);

            return response()->json([
                'success' => true,
                'wa_url' => $waUrl,
                'order_id' => $order->id,
            ]);
        });
    }
}
