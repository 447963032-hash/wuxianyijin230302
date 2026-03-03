import { City, Salary, ValidationResult, ValidationError } from './types';

/**
 * Validate city data
 * @param cities Array of city objects to validate
 * @returns Validation result with any errors found
 */
export function validateCities(cities: any[]): ValidationResult {
  const errors: ValidationError[] = [];

  cities.forEach((city, index) => {
    const row = index + 2; // Excel row 1 is header, data starts at row 2

    // Handle typo in Excel: city_namte -> city_name (fix BEFORE validation)
    // Also handle column name with trailing space: "city_namte "
    if ((!city.city_name || city.city_name.trim() === '') &&
        (city.city_namte || city['city_namte '])) {
      city.city_name = (city.city_namte || city['city_namte '])?.toString().trim() || '';
    }

    // Check required fields
    if (!city.city_name || typeof city.city_name !== 'string' || city.city_name.trim() === '') {
      errors.push({
        row,
        field: 'city_name',
        message: '城市名称不能为空'
      });
    }

    if (!city.year || typeof city.year !== 'string' || city.year.trim() === '') {
      errors.push({
        row,
        field: 'year',
        message: '年份不能为空'
      });
    } else if (!/^\d{4}$/.test(city.year.toString())) {
      errors.push({
        row,
        field: 'year',
        message: '年份格式不正确，应为4位数字（如2024）'
      });
    }

    if (city.base_min === undefined || city.base_min === null) {
      errors.push({
        row,
        field: 'base_min',
        message: '基数下限不能为空'
      });
    } else if (isNaN(Number(city.base_min)) || Number(city.base_min) <= 0) {
      errors.push({
        row,
        field: 'base_min',
        message: '基数下限必须是大于0的数字'
      });
    }

    if (city.base_max === undefined || city.base_max === null) {
      errors.push({
        row,
        field: 'base_max',
        message: '基数上限不能为空'
      });
    } else if (isNaN(Number(city.base_max)) || Number(city.base_max) <= 0) {
      errors.push({
        row,
        field: 'base_max',
        message: '基数上限必须是大于0的数字'
      });
    }

    // Validate base_min <= base_max
    if (!isNaN(Number(city.base_min)) && !isNaN(Number(city.base_max))) {
      if (Number(city.base_min) > Number(city.base_max)) {
        errors.push({
          row,
          field: 'base_max',
          message: '基数上限不能小于基数下限'
        });
      }
    }

    if (city.rate === undefined || city.rate === null) {
      errors.push({
        row,
        field: 'rate',
        message: '缴纳比例不能为空'
      });
    } else if (isNaN(Number(city.rate)) || Number(city.rate) <= 0 || Number(city.rate) > 1) {
      errors.push({
        row,
        field: 'rate',
        message: '缴纳比例必须是0到1之间的小数（如0.15表示15%）'
      });
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate salary data
 * @param salaries Array of salary objects to validate
 * @returns Validation result with any errors found
 */
export function validateSalaries(salaries: any[]): ValidationResult {
  const errors: ValidationError[] = [];

  salaries.forEach((salary, index) => {
    const row = index + 2; // Excel row 1 is header, data starts at row 2

    // Check required fields
    if (!salary.employee_id || salary.employee_id.toString().trim() === '') {
      errors.push({
        row,
        field: 'employee_id',
        message: '员工工号不能为空'
      });
    }

    if (!salary.employee_name || typeof salary.employee_name !== 'string' || salary.employee_name.trim() === '') {
      errors.push({
        row,
        field: 'employee_name',
        message: '员工姓名不能为空'
      });
    }

    if (!salary.month || salary.month.toString().trim() === '') {
      errors.push({
        row,
        field: 'month',
        message: '月份不能为空'
      });
    } else if (!/^\d{6}$/.test(salary.month.toString())) {
      errors.push({
        row,
        field: 'month',
        message: '月份格式不正确，应为6位数字（如202401）'
      });
    } else {
      // Validate month is between 01 and 12
      const month = parseInt(salary.month.toString().substring(4, 6));
      if (month < 1 || month > 12) {
        errors.push({
          row,
          field: 'month',
          message: '月份必须在01-12之间'
        });
      }
    }

    if (salary.salary_amount === undefined || salary.salary_amount === null) {
      errors.push({
        row,
        field: 'salary_amount',
        message: '工资金额不能为空'
      });
    } else if (isNaN(Number(salary.salary_amount)) || Number(salary.salary_amount) <= 0) {
      errors.push({
        row,
        field: 'salary_amount',
        message: '工资金额必须是大于0的数字'
      });
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Check for duplicate city records (same city and year)
 * @param cities Array of city objects
 * @returns Array of duplicate entries with their row numbers
 */
export function checkDuplicateCities(cities: any[]): ValidationError[] {
  const duplicates: ValidationError[] = [];
  const seen = new Map<string, number>();

  cities.forEach((city, index) => {
    const key = `${city.city_name}_${city.year}`;
    const row = index + 2;

    if (seen.has(key)) {
      duplicates.push({
        row,
        field: 'city_name, year',
        message: `与第${seen.get(key)}行重复：相同城市和年份`
      });
    } else {
      seen.set(key, row);
    }
  });

  return duplicates;
}

/**
 * Check for duplicate salary records (same employee, same month)
 * @param salaries Array of salary objects
 * @returns Array of duplicate entries with their row numbers
 */
export function checkDuplicateSalaries(salaries: any[]): ValidationError[] {
  const duplicates: ValidationError[] = [];
  const seen = new Map<string, number>();

  salaries.forEach((salary, index) => {
    const key = `${salary.employee_id}_${salary.month}`;
    const row = index + 2;

    if (seen.has(key)) {
      duplicates.push({
        row,
        field: 'employee_id, month',
        message: `与第${seen.get(key)}行重复：相同员工和月份`
      });
    } else {
      seen.set(key, row);
    }
  });

  return duplicates;
}

/**
 * Clean and normalize city data
 * @param cities Raw city data from Excel
 * @returns Cleaned city data array
 */
export function cleanCitiesData(cities: any[]): City[] {
  return cities.map(city => ({
    city_name: (city.city_name || city.city_namte || '').toString().trim(),
    year: city.year?.toString().trim() || '',
    base_min: Number(city.base_min) || 0,
    base_max: Number(city.base_max) || 0,
    rate: Number(city.rate) || 0
  })).filter(city => city.city_name !== '' && city.year !== '');
}

/**
 * Clean and normalize salary data
 * @param salaries Raw salary data from Excel
 * @returns Cleaned salary data array
 */
export function cleanSalariesData(salaries: any[]): Salary[] {
  return salaries.map(salary => ({
    employee_id: salary.employee_id?.toString().trim() || '',
    employee_name: salary.employee_name?.toString().trim() || '',
    month: salary.month?.toString().trim() || '',
    salary_amount: Number(salary.salary_amount) || 0
  })).filter(salary =>
    salary.employee_id !== '' &&
    salary.employee_name !== '' &&
    salary.month !== '' &&
    salary.salary_amount > 0
  );
}

/**
 * Comprehensive validation for city data
 * @param cities Raw city data from Excel
 * @returns Validation result with errors
 */
export function validateAndCleanCities(cities: any[]): {
  valid: boolean;
  errors: ValidationError[];
  cleanedData?: City[];
} {
  // Check for duplicates first
  const duplicates = checkDuplicateCities(cities);

  // Validate data
  const validation = validateCities(cities);

  // Combine errors
  const allErrors = [...duplicates, ...validation.errors];

  if (allErrors.length > 0) {
    return {
      valid: false,
      errors: allErrors
    };
  }

  // Clean data
  const cleaned = cleanCitiesData(cities);

  return {
    valid: true,
    errors: [],
    cleanedData: cleaned
  };
}

/**
 * Comprehensive validation for salary data
 * @param salaries Raw salary data from Excel
 * @returns Validation result with errors
 */
export function validateAndCleanSalaries(salaries: any[]): {
  valid: boolean;
  errors: ValidationError[];
  cleanedData?: Salary[];
} {
  // Check for duplicates first
  const duplicates = checkDuplicateSalaries(salaries);

  // Validate data
  const validation = validateSalaries(salaries);

  // Combine errors
  const allErrors = [...duplicates, ...validation.errors];

  if (allErrors.length > 0) {
    return {
      valid: false,
      errors: allErrors
    };
  }

  // Clean data
  const cleaned = cleanSalariesData(salaries);

  return {
    valid: true,
    errors: [],
    cleanedData: cleaned
  };
}
