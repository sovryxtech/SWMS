<?php

namespace App\Modules\Employee\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Employee\Models\Employee;
use App\Traits\MaskEmail;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class EmployeeController extends Controller
{
    use MaskEmail, ResolvesOrganization;

    private function authorizeAdmin(Request $request): void
    {
        $user = $request->user();
        if (!$user || !in_array($user->role, ['super_admin', 'admin'])) {
            abort(403, 'Unauthorized. Only administrators can manage employees.');
        }
    }

    public function index(Request $request)
    {
        $currentUser = $request->user();

        $query = User::where('role', '!=', 'citizen')
            ->where('role', '!=', 'super_admin')
            ->with('employee');

        $this->scopeOrg($query, $request);

        if ($currentUser->role === 'admin') {
            $adminEmployee = $currentUser->employee;
            if ($adminEmployee && $adminEmployee->palika_id) {
                $query->whereHas('employee', fn($q) => $q->where('palika_id', $adminEmployee->palika_id));
            }
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('email', 'like', "%{$s}%")
                  ->orWhere('phone', 'like', "%{$s}%");
            });
        }

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('status')) {
            if ($request->status === 'active') {
                $query->where('is_active', true);
            } elseif ($request->status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        if ($request->filled('department')) {
            $query->whereHas('employee', fn($q) => $q->where('department', $request->department));
        }

        if ($request->filled('province_id')) {
            $query->whereHas('employee', fn($q) => $q->where('province_id', $request->province_id));
        }

        if ($request->filled('district_id')) {
            $query->whereHas('employee', fn($q) => $q->where('district_id', $request->district_id));
        }

        if ($request->filled('palika_id')) {
            $query->whereHas('employee', fn($q) => $q->where('palika_id', $request->palika_id));
        }

        if ($request->filled('ward_id')) {
            $query->whereHas('employee', fn($q) => $q->where('ward_id', $request->ward_id));
        }

        $users = $query->orderBy('created_at', 'desc')->paginate($request->per_page ?? 15);

        $users->getCollection()->transform(function ($user) {
            $emp = $user->employee;
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $this->maskEmail($user->email),
                'phone' => $user->phone,
                'role' => $user->role,
                'is_active' => $user->is_active,
                'created_at' => $user->created_at?->toISOString(),
                'updated_at' => $user->updated_at?->toISOString(),
                'employee_id' => $emp?->employee_code,
                'department' => $emp?->department ?? '',
                'designation' => $emp?->designation,
                'province_id' => $emp?->province_id,
                'district_id' => $emp?->district_id,
                'palika_id' => $emp?->palika_id,
                'ward_id' => $emp?->ward_no ?? $emp?->ward_id,
                'address' => $emp?->address,
                'work_ward_no' => $emp?->work_ward_no,
                'assigned_area' => null,
                'last_active' => null,
                'date_of_joining' => $emp?->joining_date?->toISOString(),
                'salary_grade' => $emp?->salary_grade ?? $emp?->salary,
                'employment_status' => $emp?->employment_status ?? $emp?->employment_status,
                'attendance_record' => $emp?->attendance_record,
                'remarks' => $emp?->remarks,
                'documents_count' => $user->employeeDocuments()->count(),
                'profile_photo' => $user->profile_photo,
            ];
        });

        return $this->paginatedSuccess($users);
    }

    public function store(Request $request)
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string|max:20',
            'password' => 'required|string|min:8',
            'role' => 'required|string|in:billing_staff,meter_reader,technician,accountant',
            'designation' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'address' => 'nullable|string|max:255',
            'province_id' => 'nullable|integer',
            'district_id' => 'nullable|integer',
            'palika_id' => 'nullable|integer',
            'ward_id' => 'nullable|integer',
            'work_ward_id' => 'nullable|integer',
            'date_of_joining' => 'nullable|date',
            'salary_grade' => 'nullable|string|max:50',
            'employment_status' => 'nullable|string|max:50',
            'attendance_record' => 'nullable|string|max:100',
            'remarks' => 'nullable|string',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'is_active' => true,
        ]);

        $user->employee()->create([
            'employee_code' => 'EMP-' . strtoupper(Str::random(6)),
            'organization_id' => $this->orgId($request),
            'designation' => $validated['designation'] ?? null,
            'department' => $validated['department'] ?? null,
            'joining_date' => $validated['date_of_joining'] ?? null,
            'salary' => null,
            'salary_grade' => $validated['salary_grade'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'province_id' => $validated['province_id'] ?? null,
            'district_id' => $validated['district_id'] ?? null,
            'palika_id' => $validated['palika_id'] ?? null,
            'ward_no' => $validated['ward_id'] ?? null,
            'work_ward_no' => $validated['work_ward_id'] ?? null,
            'employment_status' => $validated['employment_status'] ?? null,
            'attendance_record' => $validated['attendance_record'] ?? null,
            'remarks' => $validated['remarks'] ?? null,
        ]);

        if ($request->hasFile('profile_photo')) {
            $user->update([
                'profile_photo_path' => $request->file('profile_photo')->store('employee-photos', 'public'),
            ]);
        }

        if ($request->hasFile('documents')) {
            foreach ($request->file('documents') as $idx => $file) {
                $user->employeeDocuments()->create([
                    'document_type' => $request->document_types[$idx] ?? 'Other',
                    'file_path' => $file->store('employee-documents', 'public'),
                    'original_name' => $file->getClientOriginalName(),
                ]);
            }
        }

        $user->load('employee');

        return $this->success($this->formatUser($user), 'Employee created successfully', 201);
    }

    public function show(Request $request, User $user)
    {
        $currentUser = $request->user();

        if ($user->role === 'citizen' || $user->role === 'super_admin') {
            return $this->error('Not an employee', 404);
        }

        if ($currentUser->role === 'admin') {
            $adminEmployee = $currentUser->employee;
            $userEmployee = $user->employee;
            
            if ($adminEmployee && $adminEmployee->palika_id && $userEmployee && $userEmployee->palika_id !== $adminEmployee->palika_id) {
                return $this->error('Access denied. Employee not in your office.', 403);
            }
        }

        $user->load('employee');

        return $this->success($this->formatUser($user));
    }

    public function update(Request $request, User $user)
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:20',
            'role' => 'sometimes|string|in:billing_staff,meter_reader,technician,accountant',
            'is_active' => 'sometimes|boolean',
            'password' => 'nullable|string|min:8',
            'designation' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'address' => 'nullable|string|max:255',
            'province_id' => 'nullable|integer',
            'district_id' => 'nullable|integer',
            'palika_id' => 'nullable|integer',
            'ward_id' => 'nullable|integer',
            'work_ward_id' => 'nullable|integer',
            'date_of_joining' => 'nullable|date',
            'salary_grade' => 'nullable|string|max:50',
            'employment_status' => 'nullable|string|max:50',
            'attendance_record' => 'nullable|string|max:100',
            'remarks' => 'nullable|string',
        ]);

        $userUpdate = collect($validated)->only(['name', 'email', 'phone', 'role', 'is_active'])->toArray();

        if ($request->filled('password')) {
            $userUpdate['password'] = Hash::make($request->password);
        }

        if ($request->hasFile('profile_photo')) {
            $userUpdate['profile_photo_path'] = $request->file('profile_photo')->store('employee-photos', 'public');
        }

        $user->update($userUpdate);

        $emp = $user->employee;
        if (!$emp) {
            $emp = $user->employee()->create([
                'employee_code' => 'EMP-' . $user->id,
                'designation' => null,
                'department' => null,
                'joining_date' => null,
                'salary' => null,
                'salary_grade' => null,
                'phone' => $user->phone,
                'address' => null,
                'province_id' => null,
                'district_id' => null,
                'palika_id' => null,
                'ward_no' => null,
                'work_ward_no' => null,
                'employment_status' => null,
                'attendance_record' => null,
                'remarks' => null,
            ]);
        }

        $empUpdate = collect($validated)->only([
            'designation', 'department', 'address',
            'province_id', 'district_id', 'palika_id',
            'date_of_joining', 'salary_grade',
            'employment_status', 'attendance_record', 'remarks',
        ])->filter(fn($v) => !is_null($v))->toArray();

        if ($request->has('ward_id')) {
            $empUpdate['ward_no'] = $request->ward_id;
        }
        if ($request->has('work_ward_id')) {
            $empUpdate['work_ward_no'] = $request->work_ward_id;
        }

        if (!empty($empUpdate)) {
            $emp->update($empUpdate);
        }

        if ($request->hasFile('documents')) {
            foreach ($request->file('documents') as $idx => $file) {
                $user->employeeDocuments()->create([
                    'document_type' => $request->document_types[$idx] ?? 'Other',
                    'file_path' => $file->store('employee-documents', 'public'),
                    'original_name' => $file->getClientOriginalName(),
                ]);
            }
        }

        $user->load('employee');

        return $this->success($this->formatUser($user), 'Employee updated successfully');
    }

    public function destroy(Request $request, User $user)
    {
        $this->authorizeAdmin($request);

        if ($user->role === 'citizen' || $user->role === 'super_admin') {
            return $this->error('Not an employee', 404);
        }

        $currentUser = $request->user();
        if ($currentUser->role === 'admin') {
            $adminEmployee = $currentUser->employee;
            $userEmployee = $user->employee;
            
            if ($adminEmployee && $adminEmployee->palika_id && $userEmployee && $userEmployee->palika_id !== $adminEmployee->palika_id) {
                return $this->error('Access denied. Employee not in your office.', 403);
            }
        }

        if ($user->employee) {
            $user->employee->delete();
        }

        $user->is_active = false;
        $user->save();

        return $this->success(null, 'Employee deactivated successfully');
    }

    public function stats(Request $request)
    {
        $currentUser = $request->user();

        $baseQuery = User::where('role', '!=', 'citizen')
            ->where('role', '!=', 'super_admin');

        $this->scopeOrg($baseQuery, $request);

        if ($currentUser->role === 'admin') {
            $adminEmployee = $currentUser->employee;
            if ($adminEmployee && $adminEmployee->palika_id) {
                $baseQuery->whereHas('employee', fn($q) => $q->where('palika_id', $adminEmployee->palika_id));
            }
        }

        $total = (clone $baseQuery)->count();
        $active = (clone $baseQuery)->where('is_active', true)->count();
        $inactive = $total - $active;
        $technicians = (clone $baseQuery)->where('role', 'technician')->count();
        $admins = (clone $baseQuery)->where('role', 'admin')->count();

        return $this->success([
            'total' => $total,
            'active' => $active,
            'inactive' => $inactive,
            'technicians' => $technicians,
            'admins' => $admins,
        ]);
    }

    private function formatUser(User $user): array
    {
        $emp = $user->employee;
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $this->maskEmail($user->email),
            'phone' => $user->phone,
            'role' => $user->role,
            'is_active' => $user->is_active,
            'created_at' => $user->created_at?->toISOString(),
            'updated_at' => $user->updated_at?->toISOString(),
            'employee_id' => $emp?->employee_code,
            'department' => $emp?->department ?? '',
            'designation' => $emp?->designation,
            'province_id' => $emp?->province_id,
            'district_id' => $emp?->district_id,
            'palika_id' => $emp?->palika_id,
            'ward_id' => $emp?->ward_no ?? $emp?->ward_id,
            'address' => $emp?->address,
            'work_ward_no' => $emp?->work_ward_no,
            'assigned_area' => null,
            'last_active' => null,
            'date_of_joining' => $emp?->joining_date?->toISOString(),
            'salary_grade' => $emp?->salary_grade ?? $emp?->salary,
            'employment_status' => $emp?->employment_status,
            'attendance_record' => $emp?->attendance_record,
            'remarks' => $emp?->remarks,
            'documents_count' => $user->employeeDocuments()->count(),
            'profile_photo' => $user->profile_photo,
        ];
    }
}
