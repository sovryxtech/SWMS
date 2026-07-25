<?php

namespace App\Modules\Auth\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ConsumerRegistrationController extends Controller
{
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'                => 'required|string|max:200',
            'email'               => 'required|email|unique:consumers,email',
            'phone'               => 'required|string|max:20',
            'citizenship_number'  => 'nullable|regex:/^[0-9]+$/|max:50',
            'address'             => 'nullable|string|max:255',
            'connection_type'     => 'required|string|in:domestic,commercial,industrial,institutional',
            'connection_date'     => 'nullable|date_format:Y-m-d|before_or_equal:today',
            'latitude'            => 'nullable|numeric',
            'longitude'           => 'nullable|numeric',
            'profile_photo'       => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',
            'province_id'         => 'nullable|integer|min:1',
            'district_id'         => 'nullable|integer|min:1',
            'palika_id'           => 'nullable|integer|min:1',
            'ward_no'             => 'nullable|integer|min:1|max:99',
            'ward_id'             => 'nullable|integer|min:1',
            'area_name'           => 'nullable|string|max:100',
            'documents'           => 'required|array|min:1',
            'documents.*'         => 'required|file|mimes:jpeg,png,jpg,pdf,doc,docx|max:10240',
            'document_types'      => 'required|array|min:1',
            'document_types.*'    => 'required|string|max:50',
        ]);

        if ($validator->fails()) {
            return $this->error($validator->errors()->first(), 422);
        }

        $data = $validator->validated();

        $consumerData = [
            'name'               => $data['name'],
            'email'              => $data['email'],
            'phone'              => $data['phone'] ?? null,
            'citizenship_number' => $data['citizenship_number'] ?? null,
            'address'            => $data['address'] ?? null,
            'connection_type'    => $data['connection_type'],
            'connection_status'  => 'pending',
            'connection_date'    => $data['connection_date'] ?? null,
            'latitude'           => $data['latitude'] ?? null,
            'longitude'          => $data['longitude'] ?? null,
            'province_id'        => $data['province_id'] ?? null,
            'district_id'        => $data['district_id'] ?? null,
            'palika_id'          => $data['palika_id'] ?? null,
            'ward_no'            => $data['ward_no'] ?? null,
            'ward_id'            => $data['ward_id'] ?? null,
            'area_name'          => $data['area_name'] ?? null,
            'created_by'         => null,
        ];

        if ($request->hasFile('profile_photo')) {
            $consumerData['profile_photo_path'] = $request->file('profile_photo')->store('profile-photos', 'public');
        }

        $consumer = Consumer::create($consumerData);

        if ($request->hasFile('documents')) {
            $types = $request->input('document_types', []);
            foreach ($request->file('documents') as $i => $file) {
                $type = $types[$i] ?? 'other';
                $path = $file->store('consumer-documents', 'public');
                $consumer->documents()->create([
                    'document_type'  => $type,
                    'file_path'      => $path,
                    'original_name'  => $file->getClientOriginalName(),
                ]);
            }
        }

        return $this->success([
            'consumer_code' => $consumer->consumer_code,
            'name'          => $consumer->name,
        ], 'Registration submitted successfully. Your application is pending verification.', 201);
    }
}
