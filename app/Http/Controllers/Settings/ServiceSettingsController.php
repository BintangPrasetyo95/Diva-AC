<?php

namespace App\Http\Controllers\Settings;

use App\Actions\UploadImageAction;
use App\Http\Controllers\Controller;
use App\Models\ServiceItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ServiceSettingsController extends Controller
{
    /**
     * Display the service settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('admin/landing-services', [
            'services' => ServiceItem::orderBy('order', 'asc')->get(),
        ]);
    }

    /**
     * Update the service settings.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'services' => 'required|array',
            'services.*.id' => 'nullable', // Can be null/string for new items
            'services.*.title_id' => 'required|string|max:255',
            'services.*.title_en' => 'required|string|max:255',
            'services.*.description_id' => 'required|string',
            'services.*.description_en' => 'required|string',
            'services.*.detailed_description_id' => 'nullable|string',
            'services.*.detailed_description_en' => 'nullable|string',
            'services.*.icon' => 'required|string',
            'services.*.image_file' => 'nullable|image|max:5120', // 5 MB, as the page says
            'services.*.is_active' => 'required|boolean',
        ]);

        $submittedIds = collect($validated['services'])
            ->filter(fn ($s) => is_numeric($s['id']))
            ->pluck('id')
            ->toArray();

        // Upload first, so a failed upload changes nothing. The image path itself is never taken from the request.
        $images = new UploadImageAction;

        foreach (array_keys($validated['services']) as $index) {
            unset($validated['services'][$index]['image_file']); // helper field

            if ($request->hasFile("services.{$index}.image_file")) {
                $validated['services'][$index]['image'] = $images->execute($request->file("services.{$index}.image_file"), 'services');
            }
        }

        // Delete services not in the submitted list
        ServiceItem::whereNotIn('id', $submittedIds)->get()->each(function ($service) use ($images) {
            $service->delete();
            $images->delete($service->image);
        });

        foreach ($validated['services'] as $index => $serviceData) {
            $id = $serviceData['id'];
            $isNew = ! is_numeric($id);

            // Set order based on array index
            $serviceData['order'] = $index;

            if ($isNew) {
                // Generate slug
                $slug = Str::slug($serviceData['title_en'], '-', 'en');
                $originalSlug = $slug;
                $count = 1;
                while (ServiceItem::withTrashed()->where('slug', $slug)->exists()) { // the unique index covers deleted rows
                    $slug = $originalSlug.'-'.$count++;
                }
                $serviceData['slug'] = $slug;
                unset($serviceData['id']); // Remove temp ID
                ServiceItem::create($serviceData);
            } else {
                $service = ServiceItem::find($id, ['*']);
                if ($service) {
                    $oldImage = $service->image;
                    $service->update($serviceData);

                    if ($service->wasChanged('image')) {
                        $images->delete($oldImage);
                    }
                }
            }
        }

        return back()->with('status', 'services-updated');
    }
}
