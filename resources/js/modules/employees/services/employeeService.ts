import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { User } from "@/types";

export interface EmployeeListParams {
  page?: number;
  per_page?: number;
  search?: string;
  department?: string;
  role?: string;
  status?: string;
  province_id?: number;
  district_id?: number;
  palika_id?: number;
  ward_id?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface Employee extends User {
  employee_id?: string;
  department: string;
  designation?: string;
  province_id?: number | null;
  district_id?: number | null;
  palika_id?: number | null;
  ward_id?: number | null;
  address?: string | null;
  work_ward_no?: number | null;
  assigned_area?: string;
  last_active?: string;
  date_of_joining?: string;
  salary_grade?: string;
  employment_status?: string;
  attendance_record?: string;
  remarks?: string;
  documents_count?: number;
  profile_photo?: string | null;
}

export interface EmployeeStats {
  total: number;
  active: number;
  inactive: number;
  technicians: number;
  admins: number;
}

export interface DocumentItem {
  file: File;
  type: string;
}

export async function fetchEmployees(params?: EmployeeListParams): Promise<PaginatedResponse<Employee>> {
  const res = await api.get(endpoints.employees.list, { params });
  const body = res.data;
  return {
    data: body.data ?? [],
    current_page: body.meta?.current_page,
    last_page: body.meta?.last_page,
    per_page: body.meta?.per_page,
    total: body.meta?.total,
    from: body.meta?.from,
    to: body.meta?.to,
  } as PaginatedResponse<Employee>;
}

export async function fetchEmployee(id: number): Promise<Employee> {
  const res = await api.get(endpoints.employees.show(id));
  return res.data?.data ?? res.data;
}

function buildFormData(data: Record<string, unknown>, documents?: DocumentItem[], photoFile?: File, extra?: Record<string, unknown>): FormData {
  const fd = new FormData()
  const all = { ...data, ...extra }
  Object.entries(all).forEach(([k, v]) => {
    if (v === undefined || v === null) return
    if (typeof v === 'boolean') fd.append(k, v ? '1' : '0')
    else fd.append(k, String(v))
  })
  if (photoFile) fd.append('profile_photo', photoFile)
  if (documents) {
    documents.forEach((doc, idx) => {
      fd.append(`documents[${idx}]`, doc.file)
      fd.append(`document_types[${idx}]`, doc.type)
    })
  }
  return fd
}

export async function createEmployee(
  data: Partial<Employee> & { password: string },
  photoFile?: File,
  documents?: DocumentItem[],
): Promise<Employee> {
  const hasFiles = photoFile || (documents && documents.length > 0)
  if (hasFiles) {
    const fd = buildFormData(data, documents, photoFile)
    const res = await api.post(endpoints.employees.create, fd)
    return res.data?.data ?? res.data;
  }
  const res = await api.post(endpoints.employees.create, data)
  return res.data?.data ?? res.data;
}

export async function updateEmployee(
  id: number,
  data: Partial<Employee>,
  photoFile?: File,
  documents?: DocumentItem[],
): Promise<Employee> {
  const hasFiles = photoFile || (documents && documents.length > 0)
  if (hasFiles) {
    const fd = buildFormData(data, documents, photoFile)
    const res = await api.post(endpoints.employees.update(id), fd)
    return res.data?.data ?? res.data;
  }
  const res = await api.put(endpoints.employees.update(id), data)
  return res.data?.data ?? res.data;
}

export async function deleteEmployee(id: number): Promise<void> {
  await api.delete(endpoints.employees.destroy(id));
}

export async function fetchEmployeeStats(): Promise<EmployeeStats> {
  const res = await api.get(`${endpoints.employees.list}/stats`);
  return res.data?.data ?? res.data;
}
