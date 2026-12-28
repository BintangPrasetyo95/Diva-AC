<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class StoreStatusController extends Controller
{
    public function toggle(Request $request)
    {
        $validated = $request->validate([
            'is_open' => 'required|boolean',
        ]);

        $status = $validated['is_open'] ? 'open' : 'closed';
        Cache::put(StoreSetting::OVERRIDE, $status, now()->endOfDay());

        return back()->with('status', 'store-status-updated');
    }

    /** Back to the opening hours, before midnight. */
    public function reset()
    {
        Cache::forget(StoreSetting::OVERRIDE);

        return back()->with('status', 'store-status-updated');
    }
}
