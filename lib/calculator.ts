import { Salary, City, Result, EmployeeAverageSalary } from './types';
import { getAllSalaries, clearResults, insertResults } from './supabase';

/**
 * Calculate average salary for each employee from all salary records
 * @returns Array of employees with their average salary
 */
export async function calculateAverageSalaries(): Promise<EmployeeAverageSalary[]> {
  const salaries = await getAllSalaries();

  // Group by employee name
  const employeeMap = new Map<string, number[]>();

  salaries.forEach(salary => {
    const name = salary.employee_name;
    if (!employeeMap.has(name)) {
      employeeMap.set(name, []);
    }
    employeeMap.get(name)!.push(salary.salary_amount);
  });

  // Calculate average for each employee
  const results: EmployeeAverageSalary[] = [];
  employeeMap.forEach((amounts, name) => {
    const sum = amounts.reduce((a, b) => a + b, 0);
    const avg = sum / amounts.length;
    results.push({
      employee_name: name,
      avg_salary: Math.round(avg * 100) / 100, // Round to 2 decimal places
      record_count: amounts.length
    });
  });

  return results;
}

/**
 * Determine contribution base based on average salary and city limits
 * @param avgSalary Employee's average salary
 * @param baseMin City's minimum base
 * @param baseMax City's maximum base
 * @returns The contribution base to use
 */
export function determineContributionBase(
  avgSalary: number,
  baseMin: number,
  baseMax: number
): number {
  if (avgSalary < baseMin) {
    return baseMin;
  } else if (avgSalary > baseMax) {
    return baseMax;
  }
  return avgSalary;
}

/**
 * Calculate company contribution fee
 * @param contributionBase The base amount to calculate from
 * @param rate The contribution rate (e.g., 0.15 for 15%)
 * @returns The company fee amount
 */
export function calculateCompanyFee(contributionBase: number, rate: number): number {
  return Math.round(contributionBase * rate * 100) / 100; // Round to 2 decimal places
}

/**
 * Main calculation function - calculates results for all employees for a given city
 * @param cityName The city to calculate for
 * @param cityData The city's standards (base_min, base_max, rate)
 * @returns Array of calculation results
 */
export async function calculateForCity(
  cityName: string,
  cityData: City
): Promise<Result[]> {
  // Get average salaries for all employees
  const employeeAverages = await calculateAverageSalaries();

  // Calculate results for each employee
  const results: Result[] = employeeAverages.map(emp => {
    const contributionBase = determineContributionBase(
      emp.avg_salary,
      cityData.base_min,
      cityData.base_max
    );

    const companyFee = calculateCompanyFee(contributionBase, cityData.rate);

    return {
      employee_name: emp.employee_name,
      city_name: cityName,
      avg_salary: emp.avg_salary,
      contribution_base: contributionBase,
      company_fee: companyFee,
      calculated_at: new Date().toISOString()
    };
  });

  return results;
}

/**
 * Execute full calculation workflow:
 * 1. Calculate average salaries
 * 2. Apply city standards
 * 3. Clear old results
 * 4. Save new results
 * @param cityName The city to calculate for
 * @returns Number of results calculated
 */
export async function executeCalculation(cityName: string): Promise<number> {
  // Get city data - this should be passed in from API
  const { getCityByName } = await import('./supabase');
  const cityData = await getCityByName(cityName);

  if (!cityData) {
    throw new Error(`City "${cityName}" not found in database`);
  }

  // Calculate results
  const results = await calculateForCity(cityName, cityData);

  // Clear old results
  await clearResults();

  // Insert new results
  await insertResults(results);

  return results.length;
}

/**
 * Calculate results without storing (for preview/testing)
 * @param cityName The city to calculate for
 * @param cityData The city's standards
 * @returns Array of calculation results
 */
export async function previewCalculation(
  cityName: string,
  cityData: City
): Promise<Result[]> {
  return await calculateForCity(cityName, cityData);
}
