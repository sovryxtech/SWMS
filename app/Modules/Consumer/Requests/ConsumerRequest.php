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
        $rules = [
            'name' => 'required|string|max:200',
            'name_ne' => 'nullable|string|max:200',
            'father_name' => 'required|string|max:200',
            'father_name_ne' => 'nullable|string|max:200',
            'citizenship_number' => 'required|regex:/^[0-9]+$/|max:50',
            'phone' => 'required|string|regex:/^[0-9]{7,15}$/|max:20',
            'email' => 'required|email|max:100',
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
            'profile_photo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',
            'province_id' => 'required|integer|exists:provinces,id',
            'district_id' => 'required|integer|exists:districts,id',
            'palika_id' => 'required|integer|exists:palikas,id',
            'ward_no' => 'required|integer|min:1|max:99',
            'ward_id' => 'required|integer|exists:wards,id',
            'area_name' => 'required|string|max:100',
        ];

        if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
            $rules['consumer_code'] = 'nullable|string|max:50|unique:consumers,consumer_code,' . $this->route('consumer');
        } else {
            $rules['consumer_code'] = 'nullable|string|max:50|unique:consumers,consumer_code';
        }

        return $rules;
    }
}
