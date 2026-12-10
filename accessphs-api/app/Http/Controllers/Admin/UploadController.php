<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Upload;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/** Public images for the CMS (article photos, product screenshots, leader photos). */
class UploadController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $file = $request->validate(['file' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120|dimensions:max_width=6000,max_height=6000'])['file'];
        $path = $file->store('uploads/'.now()->format('Y/m'), 'public');
        $upload = Upload::create([
            'disk' => 'public',
            'path' => $path,
            'original_name' => str($file->getClientOriginalName())->limit(150, ''),
            'mime' => $file->getMimeType(),
            'size' => $file->getSize(),
            'user_id' => $request->user()->id,
        ]);
        Audit::log('Upload.created', $upload);

        return response()->json(['data' => ['id' => $upload->id, 'url' => Storage::disk('public')->url($path)]], 201);
    }
}
