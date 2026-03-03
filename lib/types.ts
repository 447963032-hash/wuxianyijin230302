// Database types for 五险一金 calculator

export interface City {
  id?: number;
  city_name: string;
  year: string;
  base_min: number;
  base_max: number;
  rate: number;
}

export interface Salary {
  id?: number;
  employee_id: string;
  employee_name: string;
  month: string;
  salary_amount: number;
}

export interface Result {
  id?: number;
  employee_name: string;
  city_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
  calculated_at?: string;
}

export interface EmployeeAverageSalary {
  employee_name: string;
  avg_salary: number;
  record_count: number;
}

export interface ValidationError {
  row: number;
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface UploadResponse {
  success: boolean;
  message: string;
  insertedCount?: number;
  errors?: ValidationError[];
}

export interface CalculateResponse {
  success: boolean;
  message: string;
  results?: Result[];
}
