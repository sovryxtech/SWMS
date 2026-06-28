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
            'father_name' => 'nullable|string|max:200',
            'father_name_ne' => 'nullable|string|max:200',
            'citizenship_number' => 'nullable|string|max:50',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:100',
            'address' => 'nullable|string|max:255',
            'address_ne' => 'nullable|string|max:255',
            'ward_number' => 'nullable|string|max:10',
            'municipality' => 'nullable|string|max:100',
            'municipality_ne' => 'nullable|string|max:100',
            'district' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'connection_type' => 'required|string|in:domestic,commercial,industrial,institutional',
            'connection_status' => 'nullable|string|in:active,inactive,suspended,disconnected',
            'connection_date' => 'nullable|date',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'profile_photo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',
            'province_id' => 'nullable|integer|min:1',
            'district_id' => 'nullable|integer|min:1',
            'palika_id' => 'nullable|integer|min:1',
            'ward_no' => 'nullable|integer|min:1|max:99',
            'ward_id' => 'nullable|integer|min:1',
            'area_name' => 'nullable|string|max:100',
        ];

        if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
            $rules['consumer_code'] = 'nullable|string|max:50|unique:consumers,consumer_code,' . $this->route('consumer');
        } else {
            $rules['consumer_code'] = 'nullable|string|max:50|unique:consumers,consumer_code';
        }

        return $rules;
    }
}
