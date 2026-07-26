<?php

namespace App\Modules\Consumer\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ConsumerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $consumerId = $this->route('consumer');
        if ($consumerId instanceof \App\Modules\Consumer\Models\Consumer) {
            $consumerId = $consumerId->id;
        }

        $rules = [
            'name' => 'required|string|max:200',
            'name_ne' => 'nullable|string|max:200',
            'father_name' => 'required|string|max:200',
            'father_name_ne' => 'nullable|string|max:200',
            'citizenship_number' => 'required|string|regex:/^[0-9\-\/\(\)\s\.]+$/|max:50',
            'phone' => 'required|string|regex:/^[0-9]{10}$/',
            'email' => 'required|email|max:100|unique:consumers,email' . ($consumerId ? ',' . $consumerId : ''),
            'address' => 'required|string|max:255',
            'address_ne' => 'nullable|string|max:255',
            'ward_number' => 'nullable|string|max:10',
            'municipality' => 'nullable|string|max:100',
            'municipality_ne' => 'nullable|string|max:100',
            'district' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'connection_type' => 'required|string|in:domestic,commercial,industrial,institutional',
            'connection_status' => 'nullable|string|in:active,inactive,suspended,disconnected',
            'connection_date' => 'required|date_format:Y-m-d|before_or_equal:today',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'profile_photo' => $this->isMethod('POST') ? 'required|image|mimes:jpeg,png,jpg,gif|max:5120' : 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',
            'documents' => $this->isMethod('POST') ? 'required|array|min:2' : 'nullable|array',
            'documents.*' => 'file|mimes:jpeg,png,jpg,gif,pdf|max:10240',
            'document_types' => $this->isMethod('POST') ? 'required|array|min:2' : 'nullable|array',
            'document_types.*' => 'string|in:Citizenship,NID,Passport,Driver License,Other',
            'province_id' => 'required|integer|min:1',
            'district_id' => 'required|integer|min:1',
            'palika_id' => 'required|integer|min:1',
            'ward_id' => 'required|integer|min:1',
            'area_name' => 'required|string|max:100',
        ];

        if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
            $rules['consumer_code'] = 'nullable|string|max:50|unique:consumers,consumer_code,' . $consumerId;
        } else {
            $rules['consumer_code'] = 'nullable|string|max:50|unique:consumers,consumer_code';
        }

        return $rules;
    }
}
