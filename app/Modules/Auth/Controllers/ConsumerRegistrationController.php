<?php

namespace App\Modules\Auth\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class ConsumerRegistrationController extends Controller
{
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'                => 'required|string|max:200',
            'email'               => 'required|email|max:100',
            'phone'               => 'required|string|regex:/^[0-9]{10}$/|max:20',
            'father_name'         => 'required|string|max:200',
            'citizenship_number'  => 'required|string|regex:/^[0-9\-\/\(\)\s\.]+$/|max:50',
            'address'             => 'required|string|max:255',
            'connection_type'     => 'required|string|in:domestic,commercial,industrial,institutional',
            'connection_date'     => 'required|date_format:Y-m-d|before_or_equal:today',
            'latitude'            => 'required|numeric|between:-90,90',
            'longitude'           => 'required|numeric|between:-180,180',
            'profile_photo'       => 'required|image|mimes:jpeg,png,jpg,gif|max:5120',
            'province_id'         => 'required|integer|min:1',
            'district_id'         => 'required|integer|min:1',
            'palika_id'           => 'required|integer|min:1',
            'ward_id'             => 'required|integer|min:1',
            'area_name'           => 'required|string|max:100',
            'documents'           => 'required|array|min:2',
            'documents.*'         => 'required|file|mimes:jpeg,png,jpg,pdf,doc,docx|max:10240',
            'document_types'      => 'required|array|min:2',
            'document_types.*'    => 'required|string|max:50|in:Citizenship,NID,Passport,Driver License,Other',
        ]);

        if (!$validator->fails() && !in_array('Citizenship', $request->input('document_types', []), true)) {
            $validator->after(function ($validator) {
                $validator->errors()->add('document_types', 'A citizenship document is required.');
            });
        }

        if ($validator->fails()) {
            return $this->error($validator->errors()->first(), 422);
        }

        $data = $validator->validated();

        // Allow re-registration if existing consumer is not yet active
        $existing = Consumer::where('email', $data['email'])->first();
        if ($existing && $existing->connection_status === 'active') {
            return $this->error('An account with this email already exists and is active.', 422);
        }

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
            'ward_id'            => $data['ward_id'] ?? null,
            'area_name'          => $data['area_name'] ?? null,
            'created_by'         => null,
        ];

        if ($request->hasFile('profile_photo')) {
            $consumerData['profile_photo_path'] = $request->file('profile_photo')->store('profile-photos', 'public');
        }

        $storedPaths = [];
        try {
            $consumer = DB::transaction(function () use ($existing, $consumerData, $request, &$storedPaths) {
                if ($existing) {
                    $existing->update($consumerData);
                    $consumer = $existing;
                    $existing->documents()->delete();
                } else {
                    $consumer = Consumer::create($consumerData);
                }

                $types = $request->input('document_types', []);
                foreach ($request->file('documents', []) as $i => $file) {
                    $path = $file->store('consumer-documents', 'local');
                    $storedPaths[] = $path;
                    $consumer->documents()->create([
                        'document_type'  => $types[$i],
                        'file_path'      => $path,
                        'original_name'  => basename($file->getClientOriginalName()),
                    ]);
                }

                return $consumer;
            });
        } catch (\Throwable $exception) {
            foreach ($storedPaths as $path) {
                Storage::disk('local')->delete($path);
            }
            throw $exception;
        }

        return $this->success([
            'consumer_code' => $consumer->consumer_code,
            'name'          => $consumer->name,
        ], 'Registration submitted successfully. Your application is pending verification.', 201);
    }
}
